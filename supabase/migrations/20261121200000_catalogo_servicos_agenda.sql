-- Catálogo de serviços e agenda por capacidade da bancada (RF06, RF08, RN02, RN05). Veja a ADR-006.
-- A triagem continua obrigatória: cada serviço pertence a uma das duas modalidades
-- (rápido ~40 min ou complexo ~4 h) e tem a própria duração estimada, que a agenda soma por dia.

-- 1. CATÁLOGO DE SERVIÇOS (a oficina cadastra e ajusta; preço base é sugestão para o orçamento)
CREATE TABLE IF NOT EXISTS servicos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    classificacao_tempo VARCHAR(30) NOT NULL CHECK (classificacao_tempo IN ('rapido_40min', 'complexo_4h')),
    duracao_minutos INT NOT NULL CHECK (duracao_minutos > 0),
    preco_base NUMERIC(10,2) DEFAULT 0.00 NOT NULL CHECK (preco_base >= 0),
    ativo BOOLEAN DEFAULT true NOT NULL,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Serviços iniciais, tirados dos exemplos da RN02. Preço fica a cargo da oficina.
INSERT INTO servicos (nome, classificacao_tempo, duracao_minutos) VALUES
    ('Regulagem de ponto e tensão', 'rapido_40min', 40),
    ('Troca de agulha ou lançadeira', 'rapido_40min', 30),
    ('Lubrificação e limpeza preventiva', 'rapido_40min', 40),
    ('Reparo de placa eletrônica', 'complexo_4h', 240),
    ('Sincronismo de cabeçote de bordadeira', 'complexo_4h', 240),
    ('Troca de motor', 'complexo_4h', 180)
ON CONFLICT (nome) DO NOTHING;

-- 2. CONFIGURAÇÃO DA OFICINA (linha única; com várias oficinas vira uma linha por oficina, ADR-007)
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

-- 3. OS: serviço escolhido na triagem e duração prevista na bancada
ALTER TABLE ordens_servico ADD COLUMN IF NOT EXISTS servico_id UUID REFERENCES servicos(id) ON DELETE RESTRICT;
ALTER TABLE ordens_servico ADD COLUMN IF NOT EXISTS duracao_prevista_min INT CHECK (duracao_prevista_min > 0);

-- OS abertas antes do catálogo recebem o serviço mais longo da mesma modalidade.
UPDATE ordens_servico os
SET servico_id = s.id,
    duracao_prevista_min = COALESCE(os.duracao_prevista_min, s.duracao_minutos)
FROM (
    SELECT DISTINCT ON (classificacao_tempo) id, classificacao_tempo, duracao_minutos
    FROM servicos
    ORDER BY classificacao_tempo, duracao_minutos DESC
) s
WHERE os.servico_id IS NULL AND s.classificacao_tempo = os.classificacao_tempo;

ALTER TABLE ordens_servico ALTER COLUMN servico_id SET NOT NULL;
ALTER TABLE ordens_servico ALTER COLUMN duracao_prevista_min SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_os_servico ON ordens_servico(servico_id);
CREATE INDEX IF NOT EXISTS idx_os_previsao ON ordens_servico(previsao_entrega);

-- 4. Itens do orçamento podem apontar para o catálogo (preço sugerido e relatórios por serviço)
ALTER TABLE itens_servico_peca ADD COLUMN IF NOT EXISTS servico_id UUID REFERENCES servicos(id) ON DELETE SET NULL;

-- 5. A OS herda do serviço a modalidade e, se não vier informada, a duração (RN02).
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

-- 6. SEGURANÇA: mesmo padrão das outras tabelas, só operador autenticado.
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operadores_acesso_total ON servicos;
CREATE POLICY operadores_acesso_total ON servicos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- A configuração é uma linha só: dá para ler e alterar, mas não apagar nem criar outra.
ALTER TABLE configuracao_oficina ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS operadores_leitura ON configuracao_oficina;
DROP POLICY IF EXISTS operadores_alteracao ON configuracao_oficina;
CREATE POLICY operadores_leitura ON configuracao_oficina FOR SELECT TO authenticated USING (true);
CREATE POLICY operadores_alteracao ON configuracao_oficina FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- 7. AGENDA (RF08 e RN05): ocupação da bancada por dia, pela soma das durações previstas.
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
