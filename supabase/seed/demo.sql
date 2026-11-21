-- Dados de demonstração do CosturaOS (fictícios). Pode rodar de novo quando quiser:
-- o script apaga a demonstração anterior e recria tudo com datas a partir de hoje.
-- Rode no SQL Editor do Supabase. Para remover sem recriar, use remover-demo.sql.
--
-- Para a apresentação:
--   Portal do cliente: OS-2026-9001 + 4 últimos dígitos 1234 (máquina pronta para retirar).
--   Histórico por máquina (RF14): a Brother JX4000 (série BR-JX-55021) tem uma OS entregue e uma nova.
--   Agenda: OS distribuídas nos próximos dias úteis; a oficina fica com 7 de 8 máquinas.
--
-- Os registros de demonstração usam ids que começam com de000000 e números de OS 9001 a 9009,
-- para não se misturarem com os dados reais.

DO $$
DECLARE
    fuso TEXT;
    hoje DATE;
    dias DATE[];
    s_regulagem UUID;
    s_agulha UUID;
    s_lubrificacao UUID;
    s_placa UUID;
    s_sincronismo UUID;
    s_motor UUID;
    os RECORD;
    caminho TEXT[];
    i INT;
BEGIN
    -- 1. Limpa a demonstração anterior
    DELETE FROM pagamentos WHERE ordem_servico_id IN (
        SELECT id FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%');
    DELETE FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%';
    DELETE FROM equipamentos WHERE id::TEXT LIKE 'de000000-%';
    DELETE FROM clientes WHERE id::TEXT LIKE 'de000000-%';

    -- 2. Datas: hoje no fuso da oficina e os próximos dias de funcionamento
    SELECT c.fuso_horario INTO fuso FROM configuracao_oficina c WHERE c.id = 1;
    hoje := (now() AT TIME ZONE fuso)::DATE;
    SELECT array_agg(d ORDER BY d) INTO dias
    FROM (
        SELECT gs::DATE AS d
        FROM configuracao_oficina c, generate_series(hoje, hoje + 20, INTERVAL '1 day') gs
        WHERE c.id = 1 AND extract(isodow FROM gs)::SMALLINT = ANY (c.dias_funcionamento)
    ) x;

    SELECT id INTO s_regulagem FROM servicos WHERE nome = 'Regulagem de ponto e tensão';
    SELECT id INTO s_agulha FROM servicos WHERE nome = 'Troca de agulha ou lançadeira';
    SELECT id INTO s_lubrificacao FROM servicos WHERE nome = 'Lubrificação e limpeza preventiva';
    SELECT id INTO s_placa FROM servicos WHERE nome = 'Reparo de placa eletrônica';
    SELECT id INTO s_sincronismo FROM servicos WHERE nome = 'Sincronismo de cabeçote de bordadeira';
    SELECT id INTO s_motor FROM servicos WHERE nome = 'Troca de motor';

    -- 3. Clientes (fictícios)
    INSERT INTO clientes (id, nome, telefone, whatsapp, endereco) VALUES
        ('de000000-0000-4000-8000-0000000000c1', 'Maria do Carmo Silva', '(84) 99812-1234', '(84) 99812-1234', 'Rua das Flores, 120, Mossoró/RN'),
        ('de000000-0000-4000-8000-0000000000c2', 'José Arimatéia Costa', '(84) 99734-5521', '(84) 99734-5521', NULL),
        ('de000000-0000-4000-8000-0000000000c3', 'Confecções Fio de Ouro', '(84) 3317-4410', '(84) 99655-8810', 'Av. Alberto Maranhão, 880, Mossoró/RN'),
        ('de000000-0000-4000-8000-0000000000c4', 'Francisca Lima', '(84) 98821-4407', '(84) 98821-4407', NULL),
        ('de000000-0000-4000-8000-0000000000c5', 'Antônio Bezerra', '(84) 99107-3362', '(84) 99107-3362', NULL),
        ('de000000-0000-4000-8000-0000000000c6', 'Ateliê Ponto Certo', '(84) 3321-0902', '(84) 99440-9015', 'Rua Coronel Gurgel, 45, Mossoró/RN');

    -- 4. Máquinas
    INSERT INTO equipamentos (id, cliente_id, tipo_maquina, marca, modelo, numero_serie, estado_conservacao) VALUES
        ('de000000-0000-4000-8000-0000000000e1', 'de000000-0000-4000-8000-0000000000c1', 'domestica_mecanica', 'Singer', 'Facilita Pro 2968', 'SG-2968-10483', 'Pintura gasta na base.'),
        ('de000000-0000-4000-8000-0000000000e2', 'de000000-0000-4000-8000-0000000000c2', 'domestica_mecanica', 'Brother', 'JX4000', 'BR-JX-55021', NULL),
        ('de000000-0000-4000-8000-0000000000e3', 'de000000-0000-4000-8000-0000000000c3', 'industrial_reta', 'Jack', 'A4', 'JK-A4-88310', 'Uso diário em produção.'),
        ('de000000-0000-4000-8000-0000000000e4', 'de000000-0000-4000-8000-0000000000c3', 'overlock_interlock', 'Siruba', '747F', 'SR-747-20117', NULL),
        ('de000000-0000-4000-8000-0000000000e5', 'de000000-0000-4000-8000-0000000000c4', 'bordadeira_computadorizada', 'Brother', 'PE800', 'BR-PE8-77640', 'Tela com risco leve.'),
        ('de000000-0000-4000-8000-0000000000e6', 'de000000-0000-4000-8000-0000000000c5', 'galoneira', 'Kansai', 'WX-8803', 'KS-WX-30982', NULL),
        ('de000000-0000-4000-8000-0000000000e7', 'de000000-0000-4000-8000-0000000000c6', 'industrial_reta', 'Juki', 'DDL-8100', 'JK-DDL-61207', NULL),
        ('de000000-0000-4000-8000-0000000000e8', 'de000000-0000-4000-8000-0000000000c4', 'domestica_mecanica', 'Singer', 'Tradition 2250', 'SG-2250-44718', 'Motor com cheiro de queimado.');

    -- 5. Ordens de serviço: a modalidade e a duração vêm do serviço (gatilho da RN02)
    CREATE TEMP TABLE demo_os (
        numero TEXT, cliente TEXT, equipamento TEXT, servico UUID, status TEXT,
        entrada TIMESTAMPTZ, previsao TIMESTAMPTZ, defeito TEXT, laudo TEXT
    ) ON COMMIT DROP;

    INSERT INTO demo_os VALUES
        ('OS-2026-9001', 'c1', 'e1', s_regulagem, 'pronta',
         ((hoje - 3) + TIME '09:10') AT TIME ZONE fuso, ((hoje - 1) + TIME '16:00') AT TIME ZONE fuso,
         'Linha embolando por baixo do tecido.', 'Tensão da linha inferior desregulada. Regulada e testada em brim e malha.'),
        ('OS-2026-9002', 'c2', 'e2', s_agulha, 'entregue',
         ((hoje - 6) + TIME '10:30') AT TIME ZONE fuso, ((hoje - 4) + TIME '11:00') AT TIME ZONE fuso,
         'Pulando ponto e quebrando agulha.', 'Lançadeira com rebarba. Lançadeira e agulha trocadas.'),
        ('OS-2026-9003', 'c3', 'e3', s_motor, 'em_bancada',
         ((hoje - 2) + TIME '08:40') AT TIME ZONE fuso, (dias[1] + TIME '14:00') AT TIME ZONE fuso,
         'Motor não liga.', 'Motor embreagem queimado. Troca por motor servo aprovada pelo cliente.'),
        ('OS-2026-9004', 'c3', 'e4', s_lubrificacao, 'recebida',
         ((hoje - 1) + TIME '08:40') AT TIME ZONE fuso, (dias[1] + TIME '10:00') AT TIME ZONE fuso,
         'Revisão preventiva da facção.', NULL),
        ('OS-2026-9005', 'c4', 'e5', s_sincronismo, 'aguardando_peca',
         ((hoje - 4) + TIME '15:20') AT TIME ZONE fuso, (dias[3] + TIME '14:00') AT TIME ZONE fuso,
         'Bordado sai deslocado do desenho.', 'Sensor do cabeçote com defeito. Peça encomendada ao fornecedor.'),
        ('OS-2026-9006', 'c5', 'e6', s_regulagem, 'diagnostico',
         ((hoje - 1) + TIME '14:05') AT TIME ZONE fuso, (dias[2] + TIME '09:00') AT TIME ZONE fuso,
         'Ponto falhando no tecido de malha.', NULL),
        ('OS-2026-9007', 'c6', 'e7', s_placa, 'aguardando_aprovacao',
         ((hoje - 2) + TIME '11:00') AT TIME ZONE fuso, (dias[2] + TIME '14:00') AT TIME ZONE fuso,
         'Painel apaga sozinho durante a costura.', 'Placa de controle com capacitor estufado. Orçamento enviado pelo WhatsApp.'),
        ('OS-2026-9008', 'c2', 'e2', s_lubrificacao, 'recebida',
         (hoje + TIME '08:30') AT TIME ZONE fuso, (dias[4] + TIME '09:00') AT TIME ZONE fuso,
         'Barulho alto ao costurar.', NULL),
        ('OS-2026-9009', 'c4', 'e8', s_motor, 'recusada',
         ((hoje - 8) + TIME '09:00') AT TIME ZONE fuso, ((hoje - 5) + TIME '16:00') AT TIME ZONE fuso,
         'Motor esquentando e parando.', 'Motor original sem reparo. Troca orçada e recusada pela cliente.');

    FOR os IN SELECT * FROM demo_os LOOP
        INSERT INTO ordens_servico (numero_os, cliente_id, equipamento_id, servico_id, status, defeito_relatado,
                                    laudo_tecnico, data_entrada, previsao_entrega, data_conclusao)
        VALUES (os.numero,
                ('de000000-0000-4000-8000-0000000000' || os.cliente)::UUID,
                ('de000000-0000-4000-8000-0000000000' || os.equipamento)::UUID,
                os.servico, os.status, os.defeito, os.laudo, os.entrada, os.previsao,
                CASE WHEN os.status IN ('pronta', 'entregue') THEN os.previsao - INTERVAL '2 hours' END);

        -- Checklist de entrada (RN01) e conferência de devolução nas OS encerradas
        INSERT INTO checklists_acessorios (ordem_servico_id, pedal_eletrico, cabo_forca, caixa_bobina, quantidade_bobinas,
                                           calcador_instalado, bastidores_bordar, conferido_entrada_em, conferido_devolucao_em)
        SELECT o.id, os.equipamento NOT IN ('e3', 'e7'), true, os.equipamento IN ('e1', 'e2', 'e8'),
               CASE WHEN os.equipamento IN ('e1', 'e2', 'e8') THEN 2 ELSE 0 END, true,
               CASE WHEN os.equipamento = 'e5' THEN 'Bastidor médio 10x10 cm' END,
               os.entrada,
               CASE WHEN os.status IN ('entregue', 'recusada') THEN os.previsao + INTERVAL '1 day' END
        FROM ordens_servico o WHERE o.numero_os = os.numero;

        -- Histórico: o caminho de status até o atual (RF07)
        caminho := CASE os.status
            WHEN 'recebida' THEN ARRAY['recebida']
            WHEN 'diagnostico' THEN ARRAY['recebida', 'diagnostico']
            WHEN 'aguardando_aprovacao' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao']
            WHEN 'em_bancada' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada']
            WHEN 'aguardando_peca' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'aguardando_peca']
            WHEN 'pronta' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'pronta']
            WHEN 'entregue' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao', 'em_bancada', 'pronta', 'entregue']
            WHEN 'recusada' THEN ARRAY['recebida', 'diagnostico', 'aguardando_aprovacao', 'recusada']
        END;
        FOR i IN 1 .. array_length(caminho, 1) LOOP
            INSERT INTO historico_status (ordem_servico_id, status_anterior, status_novo, observacao, responsavel, data_mudanca)
            SELECT o.id, CASE WHEN i > 1 THEN caminho[i - 1] END, caminho[i],
                   CASE WHEN i = 1 THEN 'Abertura da OS no balcão.' END,
                   'Balcão (demonstração)', os.entrada + make_interval(hours => (i - 1) * 3)
            FROM ordens_servico o WHERE o.numero_os = os.numero;
        END LOOP;
    END LOOP;

    -- 6. Orçamentos (itens) das OS que já passaram do diagnóstico
    INSERT INTO itens_servico_peca (ordem_servico_id, tipo, servico_id, descricao, quantidade, valor_unitario, subtotal)
    SELECT o.id, v.tipo, v.servico_id, v.descricao, v.qtd, v.valor, v.qtd * v.valor
    FROM (VALUES
        ('OS-2026-9001', 'servico', s_regulagem, 'Regulagem de ponto e tensão', 1, 60.00),
        ('OS-2026-9002', 'servico', s_agulha, 'Troca de agulha ou lançadeira', 1, 35.00),
        ('OS-2026-9002', 'peca', NULL::UUID, 'Lançadeira original Brother', 1, 45.00),
        ('OS-2026-9003', 'servico', s_motor, 'Troca de motor', 1, 150.00),
        ('OS-2026-9003', 'peca', NULL::UUID, 'Motor servo 550 W', 1, 380.00),
        ('OS-2026-9005', 'servico', s_sincronismo, 'Sincronismo de cabeçote de bordadeira', 1, 220.00),
        ('OS-2026-9005', 'peca', NULL::UUID, 'Sensor do cabeçote', 1, 160.00),
        ('OS-2026-9007', 'servico', s_placa, 'Reparo de placa eletrônica', 1, 180.00),
        ('OS-2026-9007', 'peca', NULL::UUID, 'Kit de capacitores', 2, 25.00),
        ('OS-2026-9009', 'servico', s_motor, 'Troca de motor', 1, 120.00),
        ('OS-2026-9009', 'peca', NULL::UUID, 'Motor 220 V para máquina doméstica', 1, 260.00)
    ) AS v(numero, tipo, servico_id, descricao, qtd, valor)
    JOIN ordens_servico o ON o.numero_os = v.numero;

    UPDATE ordens_servico o SET
        valor_servicos = t.servicos, valor_pecas = t.pecas, valor_total = t.servicos + t.pecas
    FROM (
        SELECT ordem_servico_id,
               sum(subtotal) FILTER (WHERE tipo = 'servico') AS servicos,
               COALESCE(sum(subtotal) FILTER (WHERE tipo = 'peca'), 0) AS pecas
        FROM itens_servico_peca GROUP BY ordem_servico_id
    ) t
    WHERE t.ordem_servico_id = o.id AND o.cliente_id::TEXT LIKE 'de000000-%';

    -- 7. Pagamento da OS entregue
    INSERT INTO pagamentos (ordem_servico_id, metodo, status, valor, data_pagamento)
    SELECT o.id, 'pix', 'aprovado', o.valor_total, o.previsao_entrega + INTERVAL '1 day'
    FROM ordens_servico o WHERE o.numero_os = 'OS-2026-9002';
END $$;
