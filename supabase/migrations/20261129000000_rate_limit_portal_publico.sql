-- RNF04: limite de tentativas no portal público (máx. 5 tentativas inválidas por IP a cada 15 minutos)
-- com resposta genérica (conjunto vazio), evitando enumeração de OS ou celulares de terceiros.

CREATE TABLE IF NOT EXISTS public.portal_tentativas_consulta (
    id BIGSERIAL PRIMARY KEY,
    ip_hash TEXT NOT NULL,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('utc', NOW())
);

CREATE INDEX IF NOT EXISTS idx_portal_tentativas_ip_tempo
    ON public.portal_tentativas_consulta (ip_hash, criado_em DESC);

ALTER TABLE public.portal_tentativas_consulta ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.portal_tentativas_consulta FROM PUBLIC, anon, authenticated;

-- Atualiza consultar_os_publica para contabilizar falhas por IP (hash MD5) em janela móvel de 15 minutos.
-- Consultas válidas continuam respondendo normalmente enquanto o IP não atingir o limite;
-- ao atingir 5 falhas em 15 minutos, a função devolve vazio sem vazar o motivo (RNF04).
CREATE OR REPLACE FUNCTION public.consultar_os_publica(p_numero_os TEXT, p_ultimos4 TEXT)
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

    -- Limpeza oportunista de registros antigos (acima de 1 hora).
    DELETE FROM public.portal_tentativas_consulta
    WHERE criado_em < v_agora - INTERVAL '1 hour';

    SELECT count(*)::INTEGER INTO v_tentativas
    FROM public.portal_tentativas_consulta
    WHERE ip_hash = v_ip_hash
      AND criado_em >= v_agora - INTERVAL '15 minutes';

    IF v_tentativas >= 5 THEN
        RETURN;
    END IF;

    RETURN QUERY
    SELECT os.numero_os, os.status, eq.marca, eq.modelo, os.laudo_tecnico, os.previsao_entrega
    FROM public.ordens_servico os
    JOIN public.equipamentos eq ON eq.id = os.equipamento_id
    JOIN public.clientes c ON c.id = os.cliente_id
    WHERE os.numero_os = p_numero_os
      AND p_ultimos4 ~ '^[0-9]{4}$'
      AND right(regexp_replace(c.whatsapp, '[^0-9]', '', 'g'), 4) = p_ultimos4;

    GET DIAGNOSTICS v_encontradas = ROW_COUNT;

    IF v_encontradas = 0 THEN
        INSERT INTO public.portal_tentativas_consulta (ip_hash, criado_em)
        VALUES (v_ip_hash, v_agora);
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.consultar_os_publica(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consultar_os_publica(TEXT, TEXT) TO anon, authenticated;
