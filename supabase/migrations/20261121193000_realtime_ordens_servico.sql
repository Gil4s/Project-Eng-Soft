-- Agenda do técnico (RF08): a página só de leitura recebe as mudanças das OS em tempo real.
-- O Realtime respeita o RLS: só usuário autenticado recebe os eventos.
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
