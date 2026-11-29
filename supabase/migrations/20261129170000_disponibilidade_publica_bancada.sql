-- ==============================================================================
-- CosturaOS — Disponibilidade pública da bancada para a Agenda Online (RF08 / RNF04)
-- Expõe apenas o nível de lotação por dia (sem nomes, telefones ou números de OS),
-- permitindo ao cliente enxergar os próximos dias livres na plataforma web.
-- ==============================================================================

CREATE OR REPLACE FUNCTION disponibilidade_publica_bancada(p_dias INT DEFAULT 14)
RETURNS TABLE (
    dia DATE,
    funciona BOOLEAN,
    status_lotacao VARCHAR,
    minutos_livres INT,
    capacidade_min INT,
    percentual_ocupado INT,
    aceita_rapido BOOLEAN,
    aceita_complexo BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    WITH cfg AS (
        SELECT * FROM configuracao_oficina WHERE id = 1
    ),
    dias AS (
        SELECT gs::DATE AS dia, cfg.*
        FROM cfg,
             generate_series(
                 (now() AT TIME ZONE cfg.fuso_horario)::DATE,
                 (now() AT TIME ZONE cfg.fuso_horario)::DATE + (LEAST(GREATEST(COALESCE(p_dias, 14), 1), 30) - 1),
                 INTERVAL '1 day'
             ) AS gs
    ),
    carga AS (
        SELECT (os.previsao_entrega AT TIME ZONE cfg.fuso_horario)::DATE AS dia,
               COALESCE(SUM(os.duracao_prevista_min), 0)::INT AS minutos
        FROM ordens_servico os, cfg
        WHERE os.previsao_entrega IS NOT NULL
          AND os.status IN ('recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'aguardando_peca')
        GROUP BY 1
    ),
    base AS (
        SELECT d.dia,
               extract(isodow FROM d.dia)::SMALLINT = ANY (d.dias_funcionamento) AS funciona,
               COALESCE(c.minutos, 0) AS minutos_ocupados,
               CASE WHEN extract(isodow FROM d.dia)::SMALLINT = ANY (d.dias_funcionamento)
                    THEN d.capacidade_diaria_min
                    ELSE 0
               END AS capacidade_min
        FROM dias d
        LEFT JOIN carga c ON c.dia = d.dia
    )
    SELECT b.dia,
           b.funciona,
           CASE
               WHEN NOT b.funciona THEN 'fechado'
               WHEN b.minutos_ocupados >= b.capacidade_min THEN 'lotado'
               WHEN b.capacidade_min > 0 AND (b.minutos_ocupados * 100 / b.capacidade_min) >= 65 THEN 'parcial'
               ELSE 'livre'
           END::VARCHAR AS status_lotacao,
           GREATEST(b.capacidade_min - b.minutos_ocupados, 0) AS minutos_livres,
           b.capacidade_min,
           CASE
               WHEN b.capacidade_min <= 0 THEN 0
               ELSE LEAST(100, ROUND((b.minutos_ocupados::NUMERIC * 100) / b.capacidade_min)::INT)
           END AS percentual_ocupado,
           b.funciona AND GREATEST(b.capacidade_min - b.minutos_ocupados, 0) >= 40 AS aceita_rapido,
           b.funciona AND GREATEST(b.capacidade_min - b.minutos_ocupados, 0) >= 240 AS aceita_complexo
    FROM base b
    ORDER BY b.dia;
$$;

REVOKE ALL ON FUNCTION disponibilidade_publica_bancada(INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION disponibilidade_publica_bancada(INT) TO anon, authenticated;
