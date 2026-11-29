-- ==============================================================================
-- CosturaOS — Cadastro de operadores com código de convite e perfil (RF01/RNF04)
-- Protege o cadastro via Supabase Auth exigindo um código de convite da oficina
-- validado por função SECURITY DEFINER com rate limit, mantendo o RLS seguro.
-- ==============================================================================

-- 1. PERFIS DOS OPERADORES DA OFICINA
CREATE TABLE IF NOT EXISTS perfis_operadores (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

ALTER TABLE perfis_operadores ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operadores_acesso_total ON perfis_operadores;
CREATE POLICY operadores_acesso_total ON perfis_operadores
    FOR ALL TO authenticated
    USING (true)
    WITH CHECK (true);

-- Popula o perfil automaticamente quando um novo usuário é criado no Supabase Auth.
CREATE OR REPLACE FUNCTION registrar_perfil_operador()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_nome TEXT;
BEGIN
    v_nome := NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'nome', '')), '');
    IF v_nome IS NULL THEN
        v_nome := split_part(COALESCE(NEW.email, 'Operador'), '@', 1);
    END IF;

    INSERT INTO public.perfis_operadores (user_id, nome, email)
    VALUES (NEW.id, LEFT(v_nome, 150), COALESCE(NEW.email, ''))
    ON CONFLICT (user_id) DO UPDATE
        SET nome = EXCLUDED.nome,
            email = EXCLUDED.email;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_registrar_perfil_operador ON auth.users;
CREATE TRIGGER trg_registrar_perfil_operador
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION registrar_perfil_operador();

-- Backfill de operadores já cadastrados antes desta migração.
INSERT INTO perfis_operadores (user_id, nome, email)
SELECT
    u.id,
    LEFT(COALESCE(NULLIF(TRIM(u.raw_user_meta_data ->> 'nome'), ''), split_part(COALESCE(u.email, 'Operador'), '@', 1)), 150),
    COALESCE(u.email, '')
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

-- 2. CÓDIGO DE CONVITE DA OFICINA (armazenado apenas como hash SHA-256)
CREATE TABLE IF NOT EXISTS convites_cadastro (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo_hash TEXT NOT NULL,
    rotulo VARCHAR(80) NOT NULL DEFAULT 'Convite da oficina',
    ativo BOOLEAN NOT NULL DEFAULT true,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

ALTER TABLE convites_cadastro ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE convites_cadastro FROM PUBLIC, anon, authenticated;

-- 3. CONTROLE DE TENTATIVAS INVÁLIDAS DE CONVITE (máx. 5 falhas / 15 min por IP)
CREATE TABLE IF NOT EXISTS convite_tentativas (
    id BIGSERIAL PRIMARY KEY,
    ip_hash TEXT NOT NULL,
    tentado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_convite_tentativas_ip_tempo
    ON convite_tentativas (ip_hash, tentado_em DESC);

ALTER TABLE convite_tentativas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE convite_tentativas FROM PUBLIC, anon, authenticated;

-- Convite inicial padrão para operação acadêmica (pode ser trocado pela tela Serviços > Configurações).
INSERT INTO convites_cadastro (codigo_hash, rotulo, ativo)
SELECT
    encode(sha256(convert_to('COSTURA-2026', 'UTF8')), 'hex'),
    'Convite inicial da oficina',
    true
WHERE NOT EXISTS (SELECT 1 FROM convites_cadastro WHERE ativo = true);

-- 4. RPC PÚBLICA: valida código de convite antes do signUp, com rate limit por IP.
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
        NULLIF(TRIM(split_part(COALESCE(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''),
        NULLIF(TRIM(COALESCE(v_headers ->> 'x-real-ip', '')), ''),
        NULLIF(TRIM(COALESCE(v_headers ->> 'cf-connecting-ip', '')), ''),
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

REVOKE ALL ON FUNCTION validar_convite_cadastro(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION validar_convite_cadastro(TEXT) TO anon, authenticated;

-- 5. RPC AUTENTICADA: consulta metadados do convite ativo (sem expor o segredo).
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
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Autenticação obrigatória.';
    END IF;

    RETURN QUERY
    SELECT c.ativo, c.rotulo, c.atualizado_em
    FROM convites_cadastro c
    WHERE c.ativo = true
    ORDER BY c.atualizado_em DESC
    LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION status_convite_cadastro() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION status_convite_cadastro() TO authenticated;

-- 6. RPC AUTENTICADA: redefine o código de convite da oficina.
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
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Autenticação obrigatória.';
    END IF;

    v_normalizado := UPPER(TRIM(COALESCE(p_novo_codigo, '')));
    IF length(v_normalizado) < 6 THEN
        RAISE EXCEPTION 'O código de convite deve ter pelo menos 6 caracteres.';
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

REVOKE ALL ON FUNCTION definir_convite_cadastro(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION definir_convite_cadastro(TEXT, TEXT) TO authenticated;
