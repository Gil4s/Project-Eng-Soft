-- ==============================================================================
-- CosturaOS — DDL do Banco de Dados Relacional (PostgreSQL 15+ / Supabase)
-- Disciplina: Engenharia de Software (UFERSA 2026.2)
-- Tech Lead & Arquiteto: Guilherme Silva Aguiar (Gil)
-- ==============================================================================

-- Extensão para geração de identificadores UUID v4
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TABELA: CLIENTES
CREATE TABLE IF NOT EXISTS clientes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    whatsapp VARCHAR(20) NOT NULL,
    cpf_cnpj VARCHAR(20),
    endereco TEXT,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON clientes(telefone);
CREATE INDEX IF NOT EXISTS idx_clientes_whatsapp ON clientes(whatsapp);

-- 2. TABELA: EQUIPAMENTOS (MÁQUINAS)
CREATE TABLE IF NOT EXISTS equipamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    tipo_maquina VARCHAR(50) NOT NULL CHECK (tipo_maquina IN (
        'domestica_mecanica', 
        'domestica_eletronica', 
        'industrial_reta', 
        'overlock_interlock', 
        'galoneira', 
        'bordadeira_computadorizada',
        'outra'
    )),
    marca VARCHAR(80) NOT NULL,
    modelo VARCHAR(80) NOT NULL,
    numero_serie VARCHAR(100),
    estado_conservacao TEXT,
    criado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_equipamentos_cliente ON equipamentos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_equipamentos_serie ON equipamentos(numero_serie);

-- 3. TABELA: ORDENS DE SERVIÇO
CREATE TABLE IF NOT EXISTS ordens_servico (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    numero_os VARCHAR(30) UNIQUE NOT NULL, -- Ex: OS-2026-0042
    cliente_id UUID NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    equipamento_id UUID NOT NULL REFERENCES equipamentos(id) ON DELETE RESTRICT,
    status VARCHAR(30) NOT NULL DEFAULT 'recebida' CHECK (status IN (
        'recebida',
        'diagnostico',
        'aguardando_aprovacao',
        'em_bancada',
        'aguardando_peca',
        'pronta',
        'entregue',
        'recusada',
        'cancelada'
    )),
    classificacao_tempo VARCHAR(30) NOT NULL DEFAULT 'rapido_40min' CHECK (classificacao_tempo IN (
        'rapido_40min',
        'padrao',
        'complexo_4h'
    )),
    defeito_relatado TEXT NOT NULL,
    laudo_tecnico TEXT,
    data_entrada TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    previsao_entrega TIMESTAMPTZ,
    data_conclusao TIMESTAMPTZ,
    valor_servicos NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_pecas NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_desconto NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    valor_total NUMERIC(10,2) DEFAULT 0.00 NOT NULL,
    atualizado_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_os_status ON ordens_servico(status);
CREATE INDEX IF NOT EXISTS idx_os_cliente ON ordens_servico(cliente_id);
CREATE INDEX IF NOT EXISTS idx_os_tempo ON ordens_servico(classificacao_tempo);

-- 4. TABELA: CHECKLIST DE ACESSÓRIOS (RELAÇÃO 1:1 COM OS)
CREATE TABLE IF NOT EXISTS checklists_acessorios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID UNIQUE NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    pedal_eletrico BOOLEAN DEFAULT false NOT NULL,
    cabo_forca BOOLEAN DEFAULT false NOT NULL,
    caixa_bobina BOOLEAN DEFAULT false NOT NULL,
    quantidade_bobinas INT DEFAULT 0 NOT NULL,
    calcador_instalado BOOLEAN DEFAULT true NOT NULL,
    calcadores_adicionais TEXT,
    bastidores_bordar TEXT,
    outros_itens TEXT,
    conferido_entrada_em TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
    conferido_devolucao_em TIMESTAMPTZ
);

-- 5. TABELA: ITENS DE SERVIÇO E PEÇAS ORÇADAS
CREATE TABLE IF NOT EXISTS itens_servico_peca (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('servico', 'peca')),
    descricao VARCHAR(150) NOT NULL,
    quantidade INT DEFAULT 1 NOT NULL,
    valor_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_itens_os ON itens_servico_peca(ordem_servico_id);

-- 6. TABELA: HISTÓRICO DE MUDANÇAS DE STATUS (AUDITORIA)
CREATE TABLE IF NOT EXISTS historico_status (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    status_anterior VARCHAR(30),
    status_novo VARCHAR(30) NOT NULL,
    observacao TEXT,
    responsavel VARCHAR(100) NOT NULL,
    data_mudanca TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_historico_os ON historico_status(ordem_servico_id);

-- 7. TABELA: PAGAMENTOS (SANDBOX MERCADO PAGO)
CREATE TABLE IF NOT EXISTS pagamentos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ordem_servico_id UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE RESTRICT,
    metodo VARCHAR(30) NOT NULL CHECK (metodo IN ('pix', 'cartao_credito', 'cartao_debito', 'dinheiro')),
    status VARCHAR(30) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'recusado', 'reembolsado')),
    id_gateway_sandbox VARCHAR(100),
    valor NUMERIC(10,2) NOT NULL,
    data_pagamento TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pagamentos_os ON pagamentos(ordem_servico_id);
