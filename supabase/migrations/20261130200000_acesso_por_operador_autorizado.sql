-- ==============================================================================
-- CosturaOS — Acesso somente para operadores autorizados (RF01 / RNF04 / LGPD)
-- Até aqui, qualquer conta autenticada lia e alterava todas as tabelas, e o código
-- de convite era conferido apenas pelos aplicativos: quem chamasse a API de cadastro
-- diretamente entrava sem convite. A partir desta migração:
--   * estar autenticado não basta: a conta precisa estar autorizada no banco;
--   * a autorização é decidida pelo banco, no momento do cadastro, a partir do
--     convite enviado em raw_user_meta_data ->> 'convite';
--   * o convite inicial, que aparecia como exemplo nas telas, é desativado.
-- ==============================================================================

-- 1. MARCA DE AUTORIZAÇÃO
-- O bloco só roda uma vez: reaplicar a migração nunca autoriza contas novas.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'perfis_operadores'
          AND column_name = 'autorizado'
    ) THEN
        ALTER TABLE public.perfis_operadores ADD COLUMN autorizado BOOLEAN NOT NULL DEFAULT false;
        -- Contas que já existiam antes desta migração continuam com acesso.
        UPDATE public.perfis_operadores SET autorizado = true;
    END IF;
END $$;

-- SECURITY DEFINER para consultar perfis_operadores sem recursão de RLS.
CREATE OR REPLACE FUNCTION eh_operador()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM perfis_operadores
        WHERE user_id = auth.uid()
          AND autorizado
    );
$$;

REVOKE ALL ON FUNCTION eh_operador() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION eh_operador() TO authenticated;

-- 2. CADASTRO: o banco confere o convite (no máximo 10 códigos errados a cada 15 min).
CREATE OR REPLACE FUNCTION registrar_perfil_operador()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_nome TEXT;
    v_codigo TEXT;
    v_falhas INT;
    v_autorizado BOOLEAN := FALSE;
BEGIN
    v_nome := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'nome', '')), '');
    IF v_nome IS NULL THEN
        v_nome := split_part(COALESCE(NEW.email, 'Operador'), '@', 1);
    END IF;

    v_codigo := UPPER(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'convite', '')));
    IF v_codigo <> '' THEN
        SELECT COUNT(*)
        INTO v_falhas
        FROM convite_tentativas
        WHERE ip_hash = 'cadastro'
          AND tentado_em >= TIMEZONE('utc', NOW()) - INTERVAL '15 minutes';

        IF v_falhas < 10 THEN
            SELECT EXISTS (
                SELECT 1
                FROM convites_cadastro
                WHERE ativo = true
                  AND codigo_hash = encode(sha256(convert_to(v_codigo, 'UTF8')), 'hex')
            )
            INTO v_autorizado;

            IF NOT v_autorizado THEN
                INSERT INTO convite_tentativas (ip_hash) VALUES ('cadastro');
            END IF;
        END IF;
    END IF;

    INSERT INTO public.perfis_operadores (user_id, nome, email, autorizado)
    VALUES (NEW.id, LEFT(v_nome, 150), COALESCE(NEW.email, ''), v_autorizado)
    ON CONFLICT (user_id) DO UPDATE
        SET nome = EXCLUDED.nome,
            email = EXCLUDED.email;

    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION registrar_perfil_operador() FROM PUBLIC, anon, authenticated;

-- O convite é um segredo da oficina: sai dos metadados na primeira atualização da conta
-- (o Supabase Auth atualiza a linha logo após o cadastro) e não vai para o token de acesso.
CREATE OR REPLACE FUNCTION descartar_convite_dos_metadados()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    NEW.raw_user_meta_data := NEW.raw_user_meta_data - 'convite';
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION descartar_convite_dos_metadados() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_descartar_convite ON auth.users;
CREATE TRIGGER trg_descartar_convite
    BEFORE UPDATE ON auth.users
    FOR EACH ROW
    WHEN (NEW.raw_user_meta_data ? 'convite')
    EXECUTE FUNCTION descartar_convite_dos_metadados();

-- 3. POLÍTICAS: todas as tabelas passam a exigir operador autorizado.
DO $$
DECLARE
    tabela TEXT;
BEGIN
    FOREACH tabela IN ARRAY ARRAY[
        'clientes', 'equipamentos', 'ordens_servico', 'checklists_acessorios',
        'itens_servico_peca', 'historico_status', 'pagamentos', 'servicos'
    ] LOOP
        EXECUTE format('DROP POLICY IF EXISTS operadores_acesso_total ON %I', tabela);
        EXECUTE format(
            'CREATE POLICY operadores_acesso_total ON %I FOR ALL TO authenticated '
            'USING ((SELECT eh_operador())) WITH CHECK ((SELECT eh_operador()))',
            tabela
        );
    END LOOP;
END $$;

DROP POLICY IF EXISTS operadores_leitura ON configuracao_oficina;
CREATE POLICY operadores_leitura ON configuracao_oficina
    FOR SELECT TO authenticated
    USING ((SELECT eh_operador()));

DROP POLICY IF EXISTS operadores_alteracao ON configuracao_oficina;
CREATE POLICY operadores_alteracao ON configuracao_oficina
    FOR UPDATE TO authenticated
    USING ((SELECT eh_operador()))
    WITH CHECK ((SELECT eh_operador()));

-- Perfis: cada conta lê o próprio; operadores leem todos. Ninguém altera pela API,
-- para que uma conta não consiga se autorizar.
DROP POLICY IF EXISTS operadores_acesso_total ON perfis_operadores;
DROP POLICY IF EXISTS operadores_leitura ON perfis_operadores;
CREATE POLICY operadores_leitura ON perfis_operadores
    FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()) OR (SELECT eh_operador()));

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE perfis_operadores FROM anon, authenticated;

-- 4. CONVITE: consultar e trocar exigem operador autorizado.
CREATE OR REPLACE FUNCTION status_convite_cadastro()
RETURNS TABLE (
    ativo BOOLEAN,
    rotulo VARCHAR,
    atualizado_em TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NOT eh_operador() THEN
        RAISE EXCEPTION 'Apenas operadores autorizados consultam o convite.';
    END IF;

    RETURN QUERY
    SELECT c.ativo, c.rotulo, c.atualizado_em
    FROM convites_cadastro c
    WHERE c.ativo = true
    ORDER BY c.atualizado_em DESC
    LIMIT 1;
END;
$$;

CREATE OR REPLACE FUNCTION definir_convite_cadastro(
    p_novo_codigo TEXT,
    p_rotulo TEXT DEFAULT 'Convite da oficina'
)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_normalizado TEXT;
    v_rotulo TEXT;
    v_agora TIMESTAMPTZ := TIMEZONE('utc', NOW());
BEGIN
    IF NOT eh_operador() THEN
        RAISE EXCEPTION 'Apenas operadores autorizados trocam o convite.';
    END IF;

    v_normalizado := UPPER(TRIM(COALESCE(p_novo_codigo, '')));
    IF length(v_normalizado) < 6 THEN
        RAISE EXCEPTION 'O código de convite deve ter pelo menos 6 caracteres.';
    END IF;
    IF v_normalizado = 'COSTURA-2026' THEN
        RAISE EXCEPTION 'Escolha um código diferente do convite inicial.';
    END IF;

    v_rotulo := LEFT(COALESCE(NULLIF(TRIM(p_rotulo), ''), 'Convite da oficina'), 80);

    UPDATE convites_cadastro
    SET ativo = false,
        atualizado_em = v_agora
    WHERE ativo = true;

    INSERT INTO convites_cadastro (codigo_hash, rotulo, ativo, criado_em, atualizado_em)
    VALUES (
        encode(sha256(convert_to(v_normalizado, 'UTF8')), 'hex'),
        v_rotulo,
        true,
        v_agora,
        v_agora
    );

    RETURN v_agora;
END;
$$;

REVOKE ALL ON FUNCTION status_convite_cadastro() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION definir_convite_cadastro(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION status_convite_cadastro() TO authenticated;
GRANT EXECUTE ON FUNCTION definir_convite_cadastro(TEXT, TEXT) TO authenticated;

-- 5. LIMITE DE TENTATIVAS: usa primeiro o IP informado pela borda (cf-connecting-ip),
-- porque o início de x-forwarded-for pode ser escrito por quem faz a chamada.
CREATE OR REPLACE FUNCTION validar_convite_cadastro(p_codigo TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_headers_raw TEXT;
    v_headers JSONB := '{}'::jsonb;
    v_ip TEXT;
    v_ip_hash TEXT;
    v_falhas INT;
    v_normalizado TEXT;
    v_hash TEXT;
    v_valido BOOLEAN := FALSE;
BEGIN
    v_headers_raw := current_setting('request.headers', true);
    IF v_headers_raw IS NOT NULL AND v_headers_raw <> '' THEN
        BEGIN
            v_headers := v_headers_raw::jsonb;
        EXCEPTION WHEN OTHERS THEN
            v_headers := '{}'::jsonb;
        END;
    END IF;

    v_ip := COALESCE(
        NULLIF(TRIM(COALESCE(v_headers ->> 'cf-connecting-ip', '')), ''),
        NULLIF(TRIM(split_part(COALESCE(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''),
        NULLIF(TRIM(COALESCE(v_headers ->> 'x-real-ip', '')), ''),
        'desconhecido'
    );
    v_ip_hash := md5(v_ip);

    DELETE FROM convite_tentativas
    WHERE tentado_em < TIMEZONE('utc', NOW()) - INTERVAL '15 minutes';

    SELECT COUNT(*)
    INTO v_falhas
    FROM convite_tentativas
    WHERE ip_hash = v_ip_hash
      AND tentado_em >= TIMEZONE('utc', NOW()) - INTERVAL '15 minutes';

    IF v_falhas >= 5 THEN
        RETURN FALSE;
    END IF;

    v_normalizado := UPPER(TRIM(COALESCE(p_codigo, '')));
    IF length(v_normalizado) >= 4 THEN
        v_hash := encode(sha256(convert_to(v_normalizado, 'UTF8')), 'hex');
        SELECT EXISTS (
            SELECT 1
            FROM convites_cadastro
            WHERE ativo = true
              AND codigo_hash = v_hash
        )
        INTO v_valido;
    END IF;

    IF NOT v_valido THEN
        INSERT INTO convite_tentativas (ip_hash) VALUES (v_ip_hash);
    END IF;

    RETURN v_valido;
END;
$$;

-- 6. O convite inicial aparecia como exemplo no portal público e na documentação.
-- Um operador define o novo código em Serviços > Convite para novos operadores.
UPDATE convites_cadastro
SET ativo = false,
    atualizado_em = TIMEZONE('utc', NOW())
WHERE ativo = true
  AND codigo_hash = encode(sha256(convert_to('COSTURA-2026', 'UTF8')), 'hex');
