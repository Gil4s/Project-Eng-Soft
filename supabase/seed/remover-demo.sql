-- Remove só os dados de demonstração (ids que começam com de000000). Os dados reais ficam intactos.
DELETE FROM pagamentos WHERE ordem_servico_id IN (
    SELECT id FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%');
DELETE FROM ordens_servico WHERE cliente_id::TEXT LIKE 'de000000-%';
DELETE FROM equipamentos WHERE id::TEXT LIKE 'de000000-%';
DELETE FROM clientes WHERE id::TEXT LIKE 'de000000-%';
