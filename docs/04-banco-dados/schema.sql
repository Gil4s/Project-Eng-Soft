-- ==============================================================================
-- CosturaOS — DDL do Banco de Dados Relacional (PostgreSQL 15+ / Supabase)
-- Disciplina: Engenharia de Software (UFERSA 2026.2)
-- Tech Lead & Arquiteto: Guilherme Silva Aguiar (Gil)
-- ==============================================================================

-- Extensão para geração de identificadores UUID v4
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA: CLIENTES
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    whatsapp VARCHAR(20) NOT NULL,
    cpf_cnpj VARCHAR(20),
    endereco TEXT,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON clientes(telefone);
CREATE INDEX IF NOT EXISTS idx_clientes_whatsapp ON clientes(whatsapp);

-- 2. TABELA: EQUIPAMENTOS (MÁQUINAS)
CREATE TABLE IF NOT EXISTS equipamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    tipo_maquina VARCHAR(50) NOT NULL CHECK (tipo_maquina IN (
        'domestica_mecanica', 
        'domestica_eletronica', 
        'industrial_reta', 
        'overlock_interlock', 
        'galoneira', 
        'bordadeira_computadorizada',
        'outra'
    )),
    marca VARCHAR(80) NOT NULL,
    modelo VARCHAR(80) NOT NULL,
    numero_serie VARCHAR(100),
    estado_conservacao TEXT,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_equipamentos_cliente ON equipamentos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_equipamentos_serie ON equipamentos(numero_serie);

-- 2.1 TABELA: SERVIÇOS (CATÁLOGO DA OFICINA, RF06 / RN02 / ADR-006)
-- Cada serviço tem modalidade de triagem, duração estimada e preço base (sugestão para o orçamento).
CREATE TABLE IF NOT EXISTS servicos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    classificacao_tempo VARCHAR(30) NOT NULL CHECK (classificacao_tempo IN ('rapido_40min', 'complexo_4h')),
    duracao_minutos INT NOT NULL CHECK (duracao_minutos > 0),
    preco_base NUMERIC(10,2) DEFAULT 0.00 NOT NULL CHECK (preco_base >= 0),
    ativo BOOLEAN DEFAULT true NOT NULL,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

INSERT INTO servicos (nome, classificacao_tempo, duracao_minutos) VALUES
    ('Regulagem de ponto e tensão', 'rapido_40min', 40),
    ('Troca de agulha ou lançadeira', 'rapido_40min', 30),
    ('Lubrificação e limpeza preventiva', 'rapido_40min', 40),
    ('Reparo de placa eletrônica', 'complexo_4h', 240),
    ('Sincronismo de cabeçote de bordadeira', 'complexo_4h', 240),
    ('Troca de motor', 'complexo_4h', 180)
ON CONFLICT (nome) DO NOTHING;

-- 2.2 TABELA: CONFIGURAÇÃO DA OFICINA (LINHA ÚNICA, RN05 / ADR-007)
CREATE TABLE IF NOT EXISTS configuracao_oficina (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    capacidade_diaria_min INT DEFAULT 480 NOT NULL CHECK (capacidade_diaria_min > 0),
    limite_maquinas_simultaneas INT DEFAULT 8 NOT NULL CHECK (limite_maquinas_simultaneas > 0),
    dias_funcionamento SMALLINT[] DEFAULT '{1,2,3,4,5,6}' NOT NULL
        CHECK (cardinality(dias_funcionamento) > 0 AND dias_funcionamento <@ '{1,2,3,4,5,6,7}'::SMALLINT[]),
    fuso_horario VARCHAR(50) DEFAULT 'America/Fortaleza' NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

INSERT INTO configuracao_oficina (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 3. TABELA: ORDENS DE SERVIÇO
CREATE TABLE IF NOT EXISTS ordens_servico (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_os VARCHAR(30) UNIQUE NOT NULL, -- Ex: OS-2026-0042
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    equipamento_id UUID NOT NULL REFERENCES equipamentos(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'recebida' CHECK (status IN (
        'recebida',
        'diagnostico',
        'aguardando_aprovacao',
        'em_bancada',
        'aguardando_peca',
        'pronta',
        'entregue',
        'recusada'
    )),
    -- Triagem obrigatória (RN02): o serviço escolhido define a modalidade e a duração prevista
    servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE RESTRICT,
    -- Copiada do serviço pelo gatilho trg_os_triagem_pelo_servico (seção 11)
    classificacao_tempo VARCHAR(30) NOT NULL CHECK (classificacao_tempo IN (
        'rapido_40min',
        'complexo_4h'
    )),
    duracao_prevista_min INT NOT NULL CHECK (duracao_prevista_min > 0),
    defeito_relatado TEXT NOT NULL,
    laudo_tecnico TEXT,
    data_entrada TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    previsao_entrega TIMESTAMPTZ,
    data_conclusao TIMESTAMPTZ,
    valor_servicos NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_pecas NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_desconto NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_total NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_os_status ON ordens_servico(status);
CREATE INDEX IF NOT EXISTS idx_os_cliente ON ordens_servico(cliente_id);
CREATE INDEX IF NOT EXISTS idx_os_tempo ON ordens_servico(classificacao_tempo);
CREATE INDEX IF NOT EXISTS idx_os_servico ON ordens_servico(servico_id);
CREATE INDEX IF NOT EXISTS idx_os_previsao ON ordens_servico(previsao_entrega);

-- 4. TABELA: CHECKLIST DE ACESSÓRIOS (RELAÇÃO 1:1 COM OS)
CREATE TABLE IF NOT EXISTS checklists_acessorios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID UNIQUE NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    pedal_eletrico BOOLEAN DEFAULT false NOT NULL,
    cabo_forca BOOLEAN DEFAULT false NOT NULL,
    caixa_bobina BOOLEAN DEFAULT false NOT NULL,
    quantidade_bobinas INT DEFAULT 0 NOT NULL,
    calcador_instalado BOOLEAN DEFAULT true NOT NULL,
    calcadores_adicionais TEXT,
    bastidores_bordar TEXT,
    outros_itens TEXT,
    conferido_entrada_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    conferido_devolucao_em TIMESTAMPTZ
);

-- 5. TABELA: ITENS DE SERVIÇO E PEÇAS ORÇADAS
CREATE TABLE IF NOT EXISTS itens_servico_peca (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('servico', 'peca')),
    servico_id UUID REFERENCES servicos(id) ON DELETE SET NULL, -- opcional: item puxado do catálogo
    descricao VARCHAR(150) NOT NULL,
    quantidade INT DEFAULT 1 NOT NULL,
    valor_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_itens_os ON itens_servico_peca(ordem_servico_id);

-- 6. TABELA: HISTÓRICO DE MUDANÇAS DE STATUS (AUDITORIA)
CREATE TABLE IF NOT EXISTS historico_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    status_anterior VARCHAR(30),
    status_novo VARCHAR(30) NOT NULL,
    observacao TEXT,
    responsavel VARCHAR(100) NOT NULL,
    data_mudanca TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_historico_os ON historico_status(ordem_servico_id);

-- 7. TABELA: PAGAMENTOS (SANDBOX MERCADO PAGO)
CREATE TABLE IF NOT EXISTS pagamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE RESTRICT,
    metodo VARCHAR(30) NOT NULL CHECK (metodo IN ('pix', 'cartao_credito', 'cartao_debito', 'dinheiro')),
    status VARCHAR(30) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'recusado', 'reembolsado')),
    id_gateway_sandbox VARCHAR(100),
    valor NUMERIC(10,2) NOT NULL,
    data_pagamento TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pagamentos_os ON pagamentos(ordem_servico_id);

-- 8. SEGURANÇA: ROW LEVEL SECURITY (RNF04 / LGPD)
-- Sem RLS, a chave pública (anon) do Supabase lê e altera todas as tabelas pela API REST.
-- Estas políticas são a base. Estar autenticado NÃO basta: a seção 14 as substitui para que só
-- operadores autorizados (RF01) acessem os dados.
DO $$
DECLARE
    tabela TEXT;
BEGIN
    FOREACH tabela IN ARRAY ARRAY[
        'clientes', 'equipamentos', 'servicos', 'ordens_servico', 'checklists_acessorios',
        'itens_servico_peca', 'historico_status', 'pagamentos'
    ] LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tabela);
        EXECUTE format('DROP POLICY IF EXISTS operadores_acesso_total ON %I', tabela);
        EXECUTE format(
            'CREATE POLICY operadores_acesso_total ON %I FOR ALL TO authenticated USING (true) WITH CHECK (true)',
            tabela
        );
    END LOOP;
END $$;

-- A configuração é uma linha só: dá para ler e alterar, mas não apagar nem criar outra.
ALTER TABLE configuracao_oficina ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operadores_leitura ON configuracao_oficina;
DROP POLICY IF EXISTS operadores_alteracao ON configuracao_oficina;
CREATE POLICY operadores_leitura ON configuracao_oficina FOR SELECT TO authenticated USING (true);
CREATE POLICY operadores_alteracao ON configuracao_oficina FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- 9. PORTAL PÚBLICO (RN07 / RNF04): consulta por número da OS + 4 últimos dígitos do celular (WhatsApp),
-- com limite de 5 tentativas inválidas por IP a cada 15 minutos e resposta genérica (vazia).
CREATE TABLE IF NOT EXISTS portal_tentativas_consulta (
    id BIGSERIAL PRIMARY KEY,
    ip_hash TEXT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX IF NOT EXISTS idx_portal_tentativas_ip_tempo
    ON portal_tentativas_consulta (ip_hash, criado_em DESC);

ALTER TABLE portal_tentativas_consulta ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE portal_tentativas_consulta FROM PUBLIC, anon, authenticated;

-- SECURITY DEFINER contorna o RLS e devolve só campos não sensíveis (sem nome, telefone ou CPF).
CREATE OR REPLACE FUNCTION consultar_os_publica(p_numero_os TEXT, p_ultimos4 TEXT)
RETURNS TABLE (
    numero_os VARCHAR,
    status VARCHAR,
    marca VARCHAR,
    modelo VARCHAR,
    laudo_tecnico TEXT,
    previsao_entrega TIMESTAMPTZ
)
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_agora TIMESTAMPTZ := TIMEZONE('utc', NOW());
    v_headers_raw TEXT;
    v_headers JSONB := '{}'::JSONB;
    v_ip TEXT;
    v_ip_hash TEXT;
    v_tentativas INTEGER;
    v_encontradas INTEGER := 0;
BEGIN
    v_headers_raw := current_setting('request.headers', true);
    IF v_headers_raw IS NOT NULL AND length(trim(v_headers_raw)) > 0 THEN
        BEGIN
            v_headers := v_headers_raw::JSONB;
        EXCEPTION WHEN OTHERS THEN
            v_headers := '{}'::JSONB;
        END;
    END IF;

    v_ip := COALESCE(
        NULLIF(trim(v_headers ->> 'cf-connecting-ip'), ''),
        NULLIF(trim(split_part(COALESCE(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''),
        NULLIF(trim(v_headers ->> 'x-real-ip'), ''),
        'desconhecido'
    );
    v_ip_hash := md5(v_ip);

    DELETE FROM portal_tentativas_consulta
    WHERE criado_em < v_agora - INTERVAL '1 hour';

    SELECT count(*)::INTEGER INTO v_tentativas
    FROM portal_tentativas_consulta
    WHERE ip_hash = v_ip_hash
      AND criado_em >= v_agora - INTERVAL '15 minutes';

    IF v_tentativas >= 5 THEN
        RETURN;
    END IF;

    RETURN QUERY
    SELECT os.numero_os, os.status, eq.marca, eq.modelo, os.laudo_tecnico, os.previsao_entrega
    FROM ordens_servico os
    JOIN equipamentos eq ON eq.id = os.equipamento_id
    JOIN clientes c ON c.id = os.cliente_id
    WHERE os.numero_os = p_numero_os
      AND p_ultimos4 ~ '^[0-9]{4}$'
      AND right(regexp_replace(c.whatsapp, '[^0-9]', '', 'g'), 4) = p_ultimos4;

    GET DIAGNOSTICS v_encontradas = ROW_COUNT;

    IF v_encontradas = 0 THEN
        INSERT INTO portal_tentativas_consulta (ip_hash, criado_em)
        VALUES (v_ip_hash, v_agora);
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION consultar_os_publica(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION consultar_os_publica(TEXT, TEXT) TO anon, authenticated;

-- 10. TEMPO REAL (RF08): a agenda do técnico, só de leitura, recebe as mudanças das OS na hora.
-- O Realtime do Supabase respeita o RLS: só usuário autenticado recebe os eventos.
-- Fora do Supabase (Postgres puro) a publicação não existe e o bloco não faz nada.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
       AND NOT EXISTS (
           SELECT 1 FROM pg_publication_tables
           WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'ordens_servico'
       ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE ordens_servico;
    END IF;
END $$;

-- 11. CATÁLOGO E AGENDA (RF06, RF08, RN02, RN05 / ADR-006)
-- 11.1 A OS herda do serviço a modalidade e, se não vier informada, a duração (RN02).
CREATE OR REPLACE FUNCTION preencher_triagem_pelo_servico()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v_servico servicos%ROWTYPE;
BEGIN
    IF NEW.servico_id IS NULL THEN
        RETURN NEW; -- a restrição NOT NULL recusa a OS sem serviço
    END IF;

    IF TG_OP = 'INSERT' OR NEW.servico_id IS DISTINCT FROM OLD.servico_id THEN
        SELECT * INTO v_servico FROM servicos WHERE id = NEW.servico_id;
        IF NOT v_servico.ativo THEN
            RAISE EXCEPTION 'O serviço "%" está inativo e não pode ser usado em OS nova.', v_servico.nome
                USING ERRCODE = 'check_violation';
        END IF;

        NEW.classificacao_tempo := v_servico.classificacao_tempo;

        IF (TG_OP = 'INSERT' AND NEW.duracao_prevista_min IS NULL)
           OR (TG_OP = 'UPDATE' AND NEW.duracao_prevista_min IS NOT DISTINCT FROM OLD.duracao_prevista_min) THEN
            NEW.duracao_prevista_min := v_servico.duracao_minutos;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_os_triagem_pelo_servico ON ordens_servico;
CREATE TRIGGER trg_os_triagem_pelo_servico
    BEFORE INSERT OR UPDATE OF servico_id ON ordens_servico
    FOR EACH ROW EXECUTE FUNCTION preencher_triagem_pelo_servico();

-- 11.2 Agenda: ocupação da bancada por dia, pela soma das durações previstas (RF08, RN05).
-- Conta as OS que ainda vão para a bancada, no dia da previsão de entrega (fuso da oficina).
CREATE OR REPLACE FUNCTION ocupacao_bancada(p_inicio DATE DEFAULT NULL, p_dias INT DEFAULT 14)
RETURNS TABLE (
    dia DATE,
    funciona BOOLEAN,
    os_agendadas INT,
    minutos_ocupados INT,
    capacidade_min INT,
    minutos_livres INT,
    lotado BOOLEAN
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    WITH cfg AS (
        SELECT * FROM configuracao_oficina WHERE id = 1
    ),
    dias AS (
        SELECT gs::DATE AS dia, cfg.*
        FROM cfg,
             generate_series(
                 COALESCE(p_inicio, (now() AT TIME ZONE cfg.fuso_horario)::DATE),
                 COALESCE(p_inicio, (now() AT TIME ZONE cfg.fuso_horario)::DATE) + (LEAST(GREATEST(p_dias, 1), 90) - 1),
                 INTERVAL '1 day'
             ) AS gs
    ),
    carga AS (
        SELECT (os.previsao_entrega AT TIME ZONE cfg.fuso_horario)::DATE AS dia,
               count(*)::INT AS qtd,
               sum(os.duracao_prevista_min)::INT AS minutos
        FROM ordens_servico os, cfg
        WHERE os.previsao_entrega IS NOT NULL
          AND os.status IN ('recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'aguardando_peca')
        GROUP BY 1
    ),
    base AS (
        SELECT d.dia,
               extract(isodow FROM d.dia)::SMALLINT = ANY (d.dias_funcionamento) AS funciona,
               COALESCE(c.qtd, 0) AS os_agendadas,
               COALESCE(c.minutos, 0) AS minutos_ocupados,
               d.capacidade_diaria_min
        FROM dias d
        LEFT JOIN carga c ON c.dia = d.dia
    )
    SELECT b.dia,
           b.funciona,
           b.os_agendadas,
           b.minutos_ocupados,
           CASE WHEN b.funciona THEN b.capacidade_diaria_min ELSE 0 END,
           GREATEST(CASE WHEN b.funciona THEN b.capacidade_diaria_min ELSE 0 END - b.minutos_ocupados, 0),
           b.funciona AND b.minutos_ocupados >= b.capacidade_diaria_min
    FROM base b
    ORDER BY b.dia;
$$;

-- Primeiro dia de funcionamento com espaço para a duração pedida, nos próximos 60 dias.
-- Um serviço maior que a capacidade de um dia vai para o primeiro dia ainda vazio.
CREATE OR REPLACE FUNCTION sugerir_dia_bancada(p_duracao_min INT, p_a_partir DATE DEFAULT NULL)
RETURNS DATE
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    SELECT o.dia
    FROM ocupacao_bancada(p_a_partir, 60) o
    WHERE o.funciona
      AND (o.minutos_livres >= p_duracao_min OR o.minutos_ocupados = 0)
    ORDER BY o.dia
    LIMIT 1;
$$;

-- Espaço físico (RN05): máquinas que ainda estão na oficina, inclusive as prontas à espera do cliente.
CREATE OR REPLACE FUNCTION lotacao_oficina()
RETURNS TABLE (maquinas_na_oficina INT, limite_maquinas INT, acima_do_limite BOOLEAN)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    SELECT q.total, cfg.limite_maquinas_simultaneas, q.total >= cfg.limite_maquinas_simultaneas
    FROM configuracao_oficina cfg,
         (SELECT count(*)::INT AS total FROM ordens_servico WHERE status NOT IN ('entregue', 'recusada')) q
    WHERE cfg.id = 1;
$$;

-- As funções da agenda são só para o operador autenticado (o Supabase libera anon por padrão).
REVOKE ALL ON FUNCTION ocupacao_bancada(DATE, INT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION sugerir_dia_bancada(INT, DATE) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION lotacao_oficina() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION preencher_triagem_pelo_servico() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION ocupacao_bancada(DATE, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION sugerir_dia_bancada(INT, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION lotacao_oficina() TO authenticated;

-- 12. CADASTRO DE OPERADORES COM CÓDIGO DE CONVITE (RF01 / RNF04)
-- Ver migração supabase/migrations/20261129150000_cadastro_operadores_convite.sql:
-- - `perfis_operadores`: registra nome e e-mail dos operadores vinculados a `auth.users` via trigger.
-- - `convites_cadastro` e `convite_tentativas`: tabelas privadas (RLS sem acesso público) que guardam
--   o hash SHA-256 do código de convite da oficina e limitam tentativas inválidas (5 / 15 min por IP).
-- - Funções `validar_convite_cadastro(p_codigo)` (anon/authenticated), `status_convite_cadastro()` e
--   `definir_convite_cadastro(p_novo_codigo, p_rotulo)` (authenticated).

-- 13. AGENDA PÚBLICA ONLINE (RF08 / RNF04)
-- Ver migração supabase/migrations/20261129170000_disponibilidade_publica_bancada.sql:
-- - Função SECURITY DEFINER `disponibilidade_publica_bancada(p_dias INT DEFAULT 14)` (anon/authenticated),
--   que devolve apenas o nível de ocupação por dia (`livre`, `parcial`, `lotado`, `fechado`) e se aceita
--   serviço rápido ou complexo, sem expor nenhum dado pessoal ou número de OS.

-- 14. ACESSO SOMENTE PARA OPERADORES AUTORIZADOS (RF01 / RNF04 / ADR-009)
-- Ver migração supabase/migrations/20261130200000_acesso_por_operador_autorizado.sql:
-- - coluna `perfis_operadores.autorizado` e função `eh_operador()`;
-- - todas as políticas das seções 8 e 12 passam a exigir `eh_operador()`, e ninguém altera
--   `perfis_operadores` pela API;
-- - o gatilho de cadastro confere o convite no banco (máximo de 10 códigos errados a cada 15 min)
--   e o convite sai dos metadados da conta;
-- - o convite inicial é desativado.

-- 15. SIMULADOR DE DEMONSTRAÇÃO (recurso temporário / ADR-011)
-- Ver migração supabase/migrations/20261130230000_simulador_cenario_demonstracao.sql:
-- - coluna `configuracao_oficina.permite_simulador` (trava; desligada quando há clientes reais);
-- - função interna `inserir_cenario_demonstracao()`, também usada por supabase/seed/demo.sql;
-- - função `montar_cenario_demonstracao()` (operador autorizado), que apaga o movimento da oficina
--   e recria o cenário numa única transação.
