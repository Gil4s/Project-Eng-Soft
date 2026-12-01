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

-- O cenário vem da função da migração 20261130230000, a mesma do botão Simulador do aplicativo.
DO $$
BEGIN
    -- 1. Limpa a demonstração anterior (os dados reais ficam intactos)
    DELETE FROM pagamentos WHERE ordem_servico_id IN (
        SELECT id FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%');
    DELETE FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%';
    DELETE FROM equipamentos WHERE id::TEXT LIKE 'de000000-%';
    DELETE FROM clientes WHERE id::TEXT LIKE 'de000000-%';

    -- 2. Recria o cenário com datas a partir de hoje
    PERFORM inserir_cenario_demonstracao();
END $$;
