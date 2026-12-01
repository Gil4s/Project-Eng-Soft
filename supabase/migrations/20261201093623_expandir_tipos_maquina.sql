-- A troca da restrição é atômica e preserva todos os tipos já cadastrados.
ALTER TABLE public.equipamentos
    DROP CONSTRAINT equipamentos_tipo_maquina_check,
    ADD CONSTRAINT equipamentos_tipo_maquina_check CHECK (tipo_maquina IN (
        'domestica_mecanica',
        'domestica_eletronica',
        'industrial_reta',
        'industrial_zigue_zague',
        'industrial_transporte_duplo_triplo',
        'overlock_interlock',
        'galoneira',
        'caseadeira',
        'botoneira',
        'travete',
        'ponto_invisivel',
        'bordadeira_computadorizada',
        'quilting',
        'outra'
    ));
