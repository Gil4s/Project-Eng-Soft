-- Uma duração longa ocupa jornadas consecutivas de funcionamento, contadas para trás
-- a partir da entrega. Mantém a carga de serviços curtos no próprio dia da entrega.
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
    ordens_ativas AS (
        SELECT (os.previsao_entrega AT TIME ZONE cfg.fuso_horario)::DATE AS entrega,
               os.duracao_prevista_min AS duracao
        FROM ordens_servico os, cfg
        WHERE os.previsao_entrega IS NOT NULL
          AND os.status IN ('recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'aguardando_peca')
    ),
    carga AS (
        SELECT d.dia, count(*) FILTER (WHERE os.entrega = d.dia)::INT AS qtd,
               LEAST(2147483647, sum(
                   CASE WHEN os.duracao <= d.capacidade_diaria_min THEN os.duracao
                        WHEN extract(isodow FROM d.dia)::smallint = ANY(d.dias_funcionamento)
                        THEN GREATEST(0, LEAST(d.capacidade_diaria_min, os.duracao::bigint -
                            dias_apos.total::bigint * d.capacidade_diaria_min))
                        ELSE 0
                   END
               ))::INT AS minutos
        FROM dias d
        JOIN ordens_ativas os ON os.entrega >= d.dia
          AND (os.duracao > d.capacidade_diaria_min OR os.entrega = d.dia)
        CROSS JOIN LATERAL (
            -- Jornadas após este dia, até a data de entrega. Semanas inteiras dispensam iteração.
            SELECT ((os.entrega - d.dia) / 7) * (
                SELECT count(DISTINCT dia_util) FROM unnest(d.dias_funcionamento) AS dia_util
            ) + count(*) AS total
            FROM generate_series(1, (os.entrega - d.dia) % 7) AS passo
            WHERE extract(isodow FROM d.dia + passo)::smallint = ANY(d.dias_funcionamento)
        ) dias_apos
        WHERE os.duracao <= d.capacidade_diaria_min
           OR extract(isodow FROM d.dia)::smallint = ANY(d.dias_funcionamento)
           OR os.entrega = d.dia
        GROUP BY d.dia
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

-- A sugestão encontra o primeiro prazo cuja sequência de jornadas comporta o serviço.
CREATE OR REPLACE FUNCTION sugerir_dia_bancada(p_duracao_min INT, p_a_partir DATE DEFAULT NULL)
RETURNS DATE
LANGUAGE sql
STABLE
SET search_path = public
AS $$
    WITH dias AS (
        SELECT o.*, row_number() OVER (ORDER BY o.dia) AS jornada,
               1 + (p_duracao_min - 1) / nullif(o.capacidade_min, 0) AS jornadas_necessarias
        FROM ocupacao_bancada(p_a_partir, 90) o
        WHERE o.funciona AND p_duracao_min > 0
    )
    SELECT prazo.dia
    FROM dias prazo
    WHERE prazo.jornada >= prazo.jornadas_necessarias
      AND NOT EXISTS (
          SELECT FROM dias d
          WHERE d.jornada BETWEEN prazo.jornada - prazo.jornadas_necessarias + 1 AND prazo.jornada
            AND d.minutos_livres < LEAST(d.capacidade_min,
                p_duracao_min::bigint - (prazo.jornada - d.jornada) * d.capacidade_min)
      )
    ORDER BY prazo.dia
    LIMIT 1;
$$;

-- O portal reaproveita o cálculo interno e devolve somente indicadores de capacidade.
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
SET search_path = public, pg_temp
AS $$
    WITH base AS (
        SELECT * FROM ocupacao_bancada(NULL, LEAST(GREATEST(COALESCE(p_dias, 14), 1), 30))
    )
    SELECT b.dia,
           b.funciona,
           CASE
               WHEN NOT b.funciona THEN 'fechado'
               WHEN b.minutos_ocupados >= b.capacidade_min THEN 'lotado'
               WHEN b.capacidade_min > 0 AND (b.minutos_ocupados::bigint * 100 / b.capacidade_min) >= 65 THEN 'parcial'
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
