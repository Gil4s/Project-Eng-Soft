-- O identificador gerado no formulário identifica a mesma tentativa após perda de conexão.
-- O gatilho existente copia a duração e a modalidade do serviço no INSERT da ordem.
CREATE OR REPLACE FUNCTION public.abrir_pedido_aprovado(
    p_id uuid, p_cliente_id uuid, p_equipamento_id uuid, p_servico_id uuid,
    p_defeito text, p_dia date, p_acessorios text, p_laudo text,
    p_servico_centavos bigint, p_extras jsonb, p_desconto_centavos bigint, p_aprovado boolean
) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public, pg_temp
AS $$
DECLARE
    v_os ordens_servico%ROWTYPE;
    v_cliente clientes%ROWTYPE;
    v_maquina equipamentos%ROWTYPE;
    v_servico servicos%ROWTYPE;
    v_checklist checklists_acessorios%ROWTYPE;
    v_fuso text;
    v_ano text;
    v_sequencia text;
    v_responsavel text;
    v_item record;
    v_servicos bigint := p_servico_centavos;
    v_pecas bigint := 0;
    v_subtotal bigint;
BEGIN
    IF NOT eh_operador() THEN
        RAISE EXCEPTION 'Apenas operadores autorizados podem abrir pedidos.';
    END IF;
    IF p_id IS NULL OR p_aprovado IS DISTINCT FROM true OR nullif(btrim(p_defeito), '') IS NULL THEN
        RAISE EXCEPTION 'Informe o defeito e confirme a aprovação do orçamento.';
    END IF;

    SELECT fuso_horario INTO STRICT v_fuso FROM configuracao_oficina WHERE id = 1;
    v_ano := to_char(now() AT TIME ZONE v_fuso, 'YYYY');
    -- Serializa a numeração e a repetição de uma abertura antes de consultar o último número.
    PERFORM pg_advisory_xact_lock(319051, v_ano::integer);
    SELECT * INTO v_os FROM ordens_servico WHERE id = p_id;
    IF FOUND AND (v_os.cliente_id, v_os.equipamento_id, v_os.servico_id)
        IS DISTINCT FROM (p_cliente_id, p_equipamento_id, p_servico_id) THEN
        RAISE EXCEPTION 'Esta abertura já foi registrada para outro pedido.';
    END IF;

    SELECT * INTO STRICT v_cliente FROM clientes WHERE id = p_cliente_id;
    SELECT * INTO v_maquina FROM equipamentos WHERE id = p_equipamento_id AND cliente_id = p_cliente_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Selecione uma máquina do cliente informado.'; END IF;
    SELECT * INTO STRICT v_servico FROM servicos WHERE id = p_servico_id;

    IF v_os.id IS NULL THEN
        IF NOT v_servico.ativo THEN RAISE EXCEPTION 'Escolha um serviço ativo do catálogo.'; END IF;
        IF p_servico_centavos IS NULL OR p_servico_centavos NOT BETWEEN 0 AND 9999999999
           OR p_desconto_centavos IS NULL OR p_desconto_centavos NOT BETWEEN 0 AND 9999999999
           OR jsonb_typeof(p_extras) IS DISTINCT FROM 'array' THEN
            RAISE EXCEPTION 'Confira os valores do orçamento.';
        END IF;

        SELECT (coalesce(max(split_part(numero_os, '-', 3)::bigint), 0) + 1)::text INTO v_sequencia
        FROM ordens_servico WHERE numero_os ~ ('^OS-' || v_ano || '-[0-9]+$');

        INSERT INTO ordens_servico (
            id, numero_os, cliente_id, equipamento_id, servico_id, status, defeito_relatado, laudo_tecnico,
            previsao_entrega
        ) VALUES (
            p_id, 'OS-' || v_ano || '-' || lpad(v_sequencia, greatest(4, length(v_sequencia)), '0'),
            p_cliente_id, p_equipamento_id, p_servico_id, 'em_bancada', btrim(p_defeito),
            nullif(btrim(p_laudo), ''), (p_dia + time '17:00') AT TIME ZONE v_fuso
        );
        INSERT INTO itens_servico_peca (
            ordem_servico_id, servico_id, tipo, descricao, quantidade, valor_unitario, subtotal
        ) VALUES (p_id, p_servico_id, 'servico', v_servico.nome, 1, p_servico_centavos / 100.0, p_servico_centavos / 100.0);

        FOR v_item IN SELECT * FROM jsonb_to_recordset(p_extras)
            AS x(tipo text, descricao text, quantidade integer, centavos bigint)
        LOOP
            IF v_item.tipo IS NULL OR v_item.tipo NOT IN ('servico', 'peca')
               OR nullif(btrim(v_item.descricao), '') IS NULL OR length(btrim(v_item.descricao)) > 150
               OR v_item.quantidade IS NULL OR v_item.quantidade < 1
               OR v_item.centavos IS NULL OR v_item.centavos NOT BETWEEN 0 AND 9999999999 THEN
                RAISE EXCEPTION 'Confira a descrição, quantidade e valor dos itens do orçamento.';
            END IF;
            v_subtotal := v_item.quantidade::bigint * v_item.centavos;
            IF v_item.tipo = 'servico' THEN v_servicos := v_servicos + v_subtotal;
            ELSE v_pecas := v_pecas + v_subtotal; END IF;
            INSERT INTO itens_servico_peca (ordem_servico_id, tipo, descricao, quantidade, valor_unitario, subtotal)
            VALUES (p_id, v_item.tipo, btrim(v_item.descricao), v_item.quantidade, v_item.centavos / 100.0, v_subtotal / 100.0);
        END LOOP;

        IF p_desconto_centavos > v_servicos + v_pecas THEN RAISE EXCEPTION 'O desconto supera o orçamento.'; END IF;
        UPDATE ordens_servico SET valor_servicos = v_servicos / 100.0, valor_pecas = v_pecas / 100.0,
            valor_desconto = p_desconto_centavos / 100.0, valor_total = (v_servicos + v_pecas - p_desconto_centavos) / 100.0
        WHERE id = p_id RETURNING * INTO v_os;

        INSERT INTO checklists_acessorios (ordem_servico_id, calcador_instalado, outros_itens)
        VALUES (p_id, false, nullif(btrim(p_acessorios), ''));
        SELECT left(nome, 100) INTO STRICT v_responsavel FROM perfis_operadores WHERE user_id = auth.uid();
        INSERT INTO historico_status (ordem_servico_id, status_anterior, status_novo, observacao, responsavel)
        VALUES (p_id, NULL, 'em_bancada', 'Pedido aberto com orçamento aprovado pelo cliente no balcão.', v_responsavel);
    END IF;

    SELECT * INTO STRICT v_checklist FROM checklists_acessorios WHERE ordem_servico_id = p_id;
    RETURN jsonb_build_object(
        'ordem', to_jsonb(v_os), 'checklist', to_jsonb(v_checklist), 'cliente_nome', v_cliente.nome,
        'cliente_whatsapp', v_cliente.whatsapp, 'maquina', concat_ws(' ', v_maquina.marca, v_maquina.modelo),
        'numero_serie', v_maquina.numero_serie, 'servico_nome', v_servico.nome
    );
END;
$$;

REVOKE ALL ON FUNCTION public.abrir_pedido_aprovado(uuid,uuid,uuid,uuid,text,date,text,text,bigint,jsonb,bigint,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.abrir_pedido_aprovado(uuid,uuid,uuid,uuid,text,date,text,text,bigint,jsonb,bigint,boolean) TO authenticated;
