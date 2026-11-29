# Documento de Especificação de Requisitos e Modelagem de Software (UML & DER)
## Sistema: CosturaOS — Gestão Especializada de Manutenção de Máquinas de Costura e Bordar

> **Disciplina:** Engenharia de Software  
> **Instituição:** Universidade Federal Rural do Semi-Árido (UFERSA) — Semestre 2026.2  
> **Departamento:** Engenharia e Ciência da Computação (DECC)  
> **Data de Homologação:** 02 de Novembro de 2026  
> **Versão:** 2.0 (Marco de Entrega da Unidade II)  

---

### Autoria da Equipe (5 Integrantes)

| Integrante | Papel Formal | Atribuição Técnica |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Tech Lead / Arquiteto de Software / Scrum Master | Arquitetura, Scaffolding, DevOps/CI-CD, Backend Core, Code Review e Envoltório Tauri v2 |
| **João Victor Ferreira da Silva** | Frontend Developer & UI/UX | Implementação de interfaces React, componentes shadcn/ui, estilização Tailwind CSS e UX de OS |
| **Lucas Assis da Costa Pereira** | Full Stack Developer | Regras de negócio, endpoints de API, validações de esquemas de dados e catálogo de máquinas |
| **Anderson da Cruz Almeida** | Full Stack Developer | Fluxo e máquina de estados da OS, controle visual de ocupação de bancada e histórico por número de série |
| **Roniere Freire de Oliveira Junior** | Full Stack Developer & Repr. Cliente | Módulo de clientes, laudo técnico, orçamentos, integração de WhatsApp e interface com o domínio da oficina |

---

## 1. Documento de Visão e Escopo

### 1.1 Declaração do Problema
A manutenção de máquinas de costura e bordar é um serviço altamente artesanal e técnico, onde oficinas de pequeno e médio porte enfrentam desafios operacionais decorrentes da ausência de sistemas especialistas:
- **Perda e Extravio de Acessórios:** Clientes deixam peças periféricas essenciais (pedal de acionamento reostato, cabos elétricos, sapatas/calcadores específicos, caixas de bobina e bastidores de bordar). Sem conferência formal, ocorrem disputas e atritos na devolução.
- **Invisibilidade da Capacidade de Bancada:** Encomendas são aceitas por demanda contínua sem métrica de capacidade física, gerando desorganização espacial na oficina.
- **Disparidade de Complexidade Operacional:** Reparos rápidos de regulagem e lubrificação (~40 min) disputam espaço e prioridade com consertos complexos de máquinas de bordar computadorizadas (~4 horas ou mais).
- **Sobrecarga de Interrupções de Atendimento:** Clientes telefonam ou comparecem fisicamente ao balcão repetidas vezes para questionar o estado do reparo ("já ficou pronta?"), interrompendo a concentração do técnico na bancada.

### 1.2 Objetivos do Projeto (CosturaOS)
- Digitalizar integralmente a abertura de Ordens de Serviço (OS) com checklist obrigatório de acessórios e registro fotográfico.
- Implementar fila visual de triagem separando ordens rápidas (40 min) de ordens complexas (4h), monitorando a capacidade de ocupação da oficina.
- Reduzir o tempo de aprovação de orçamentos através do envio estruturado de mensagens via WhatsApp com um clique.
- Prover um Portal Público Web leve e responsivo para que os clientes acompanhem o status da sua máquina em tempo real pelo smartphone, mitigando interrupções no balcão em mais de 70%.
- Garantir histórico de intervenções mecânicas por número de série do equipamento e emissão de certificado formal de garantia técnica (90 dias).

### 1.3 Limites do Sistema (Escopo do Projeto)

#### O que ESTÁ no Escopo:
1. Módulo de Autenticação e Gestão de Operadores da Oficina.
2. Cadastro Rápido e Busca Preditiva de Clientes por Telefone/WhatsApp.
3. Catálogo de Máquinas de Costura e Bordar com especificações de tipo, marca, modelo e número de série.
4. Checklist Digital Obrigatório de Acessórios na recepção e na devolução.
5. Triagem e Fila Visual de Bancada com classificação de tempo (~40 min vs ~4 horas).
6. Elaboração de Laudo Técnico Preliminar e Orçamento discriminado (Mão de Obra + Peças).
7. Disparo padronizado de Orçamento e Notificação de Conclusão via WhatsApp.
8. Portal Público Web Mobile para Consulta de Status de OS pelo cliente final.
9. Simulação de Pagamentos em ambiente Sandbox (Mercado Pago PIX e Cartão).
10. Emissão de Recibo Digital com Termo de Garantia Legal de 90 dias.
11. Executável Desktop Nativo leve para operação de balcão via Tauri v2 (< 50MB de RAM) com suporte a impressão térmica.

#### O que NÃO ESTÁ no Escopo (Fora de Escopo):
- Módulo de emissão fiscal eletrônica oficial (NFC-e / NF-e com certificado digital A1).
- Controle de estoque multi-filial de revenda de tecidos e armarinhos.
- Gateway de pagamento em modo de produção real (utilizar-se-á credenciais de Sandbox/testes).
- Aplicativo mobile nativo para publicação em Google Play / Apple App Store (será utilizado Web App responsivo).

---

## 2. Levantamento e Especificação de Requisitos

### 2.1 Requisitos Funcionais (RF)

| Código | Nome do Requisito | Descrição Detalhada | Prioridade |
|---|---|---|---|
| **RF01** | Autenticação de Operadores | O sistema deve permitir que operadores da oficina efetuem login seguro com e-mail/senha. | Essencial |
| **RF02** | Cadastro Rápido de Clientes | O sistema deve permitir cadastrar e buscar clientes por telefone/WhatsApp, nome e CPF. | Essencial |
| **RF03** | Cadastro de Equipamentos | O sistema deve cadastrar máquinas vinculadas ao cliente, registrando tipo (doméstica, industrial, overlock, bordar), marca, modelo e número de série. | Essencial |
| **RF04** | Checklist de Acessórios | Na entrada e na devolução do equipamento, o sistema deve registrar a conferência obrigatória de acessórios deixados (pedal, cabos, calcadores, bobinas, bastidores). | Essencial |
| **RF05** | Abertura de Ordem de Serviço | O sistema deve gerar um número sequencial único de OS (ex: OS-2026-0042) associando cliente, máquina e defeito relatado. | Essencial |
| **RF06** | Triagem e Classificação de Tempo | O sistema deve permitir classificar a OS em duas modalidades de vazão: *Serviço Rápido (~40 min)* ou *Serviço Complexo (~4 horas)*. | Essencial |
| **RF07** | Gestão de Estados da OS | O sistema deve atualizar o status da OS conforme o fluxo: Recebida ➔ Em Diagnóstico ➔ Aguardando Aprovação ➔ Em Bancada ➔ Pronta ➔ Entregue. | Essencial |
| **RF08** | Painel de Capacidade de Bancada | O sistema deve exibir painel Kanban da oficina e emitir alerta visual quando a quantidade de máquinas atingir o limite físico da oficina. | Importante |
| **RF09** | Emissão de Laudo e Orçamento | O sistema deve permitir discriminar itens de mão de obra técnica e peças substituídas, totalizando valores com descontos opcionais. | Essencial |
| **RF10** | Integração com WhatsApp | O sistema deve gerar links e mensagens pré-formatadas para envio do orçamento e aviso de máquina pronta diretamente ao WhatsApp do cliente. | Importante |
| **RF11** | Portal Público de Consulta | O sistema deve disponibilizar página pública responsiva onde o cliente visualiza o status e laudo da sua OS mediante Número da OS + 4 últimos dígitos do celular cadastrado. | Essencial |
| **RF12** | Checkout Sandbox de Pagamento | O sistema deve simular recebimentos via PIX dinâmico (QR Code) e cartão de crédito via API Sandbox do Mercado Pago. | Desejável |
| **RF13** | Emissão de Termo de Garantia | O sistema deve gerar comprovante digital de entrega e termo de garantia de 90 dias com base no art. 26 do CDC. | Importante |
| **RF14** | Histórico por Número de Série | O sistema deve permitir consultar todo o histórico pregresso de manutenções e peças trocadas de uma máquina específica. | Importante |

### 2.2 Requisitos Não-Funcionais (RNF)

| Código | Categoria | Critério Técnico Mensurável |
|---|---|---|
| **RNF01** | Desempenho e Leveza | A versão desktop de bancada (Tauri v2) deve operar consumindo menos de 50MB de memória RAM. |
| **RNF02** | Tempo de Resposta | Requisições de consulta pública no portal devem responder em menos de 800 milissegundos sob rede móvel 4G. |
| **RNF03** | Usabilidade e Responsividade | A interface web deve ser responsiva (Tailwind CSS), adaptando-se perfeitamente de telas de smartphones (360px) a monitores Full HD (1920px). |
| **RNF04** | Segurança e Privacidade | A consulta pública de OS deve validar conjuntamente o Código da OS e os 4 últimos dígitos do celular do cliente, limitar as tentativas (máx. 5 por IP a cada 15 minutos) e responder com mensagem genérica, prevenindo enumeração de dados de terceiros. As tabelas devem ter Row Level Security ativo no Supabase. |
| **RNF05** | Disponibilidade e Persistência | Os dados devem ser armazenados em banco relacional PostgreSQL em nuvem (Supabase) com redundância e backups gerenciados. |
| **RNF06** | Manutenibilidade e Tipagem | O frontend e os adaptadores de dados devem ser construídos estritamente em TypeScript com tipagem estrita (*strict mode*). |

### 2.3 Regras de Negócio (RN)
- **RN01 (Acessórios Obrigatórios):** Nenhuma OS pode avançar do status `Recebida` para `Em Diagnóstico` sem a confirmação formal do checklist de acessórios deixados.
- **RN02 (Aprovação Prévia):** A OS não pode assumir o status `Em Bancada` para reparo sem que o orçamento tenha sido formalmente aprovado pelo cliente, exceto se o valor estiver abaixo de limite previamente autorizado.
- **RN03 (Prazos Padrão):** Serviços classificados como *Rápidos* devem ter estimativa padrão de entrega em até 24 horas; serviços *Complexos* possuem estimativa balizada pela disponibilidade de peças sob encomenda.
- **RN04 (Garantia Legal):** Todo serviço entregue e liquidado goza de garantia legal de 90 dias a partir da data de entrega, cobrindo exclusivamente as peças substituídas e o serviço discriminado no laudo.

---

## 3. Especificação Detalhada dos Casos de Uso (UML)

### 3.1 Atores do Sistema
1. **Atendente / Técnico:** Operador autenticado da oficina que cadastra clientes, recebe equipamentos, realiza triagem, executa consertos e gerencia ordens de serviço.
2. **Cliente Final:** Proprietário do maquinário que recebe mensagens via WhatsApp e consulta o andamento da sua OS no portal público.
3. **Gateway de Pagamento (Sistema Externo):** Serviço sandbox (Mercado Pago) responsável pela geração simulada de cobranças PIX e cartões.

### 3.2 Especificação dos Casos de Uso Principais

> A numeração segue o Diagrama de Casos de Uso (seção 5.1).

#### [CSU04] Abrir OS e Triar Tempo (com Checklist de Acessórios)
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** Operador autenticado no sistema.
- **Fluxo Principal:**
  1. O operador pesquisa o cliente pelo telefone/WhatsApp ou cadastra um novo cliente (RF02).
  2. O operador seleciona a máquina do cliente cadastrada ou registra um novo maquinário informando tipo, marca, modelo e série (RF03).
  3. O operador insere a descrição textual do defeito relatado pelo cliente.
  4. O sistema apresenta a lista de conferência de acessórios (pedal elétrico, cabos, carretéis, caixas de bobina, sapatas/calcadores, bastidores de bordar).
  5. O operador assinala os itens que permanecerão na oficina e anexa observações sobre o estado estético externo.
  6. O operador seleciona a classificação preliminar: *Serviço Rápido (~40 min)* ou *Serviço Complexo (~4 horas)*.
  7. O sistema gera o identificador único da OS (ex: `OS-2026-0105`) com status `Recebida` e data/hora de abertura.
  8. O sistema disponibiliza a opção de enviar o comprovante de recepção digital ao WhatsApp do cliente.
- **Pós-condições:** OS persistida no banco de dados e adicionada à fila de bancada com checklist registrado.

#### [CSU05] Gerenciar Fila de Bancada e Atualizar Status
- **Ator Primário:** Atendente / Técnico.
- **Pré-condições:** OS existente no status `Recebida` ou `Em Diagnóstico`.
- **Fluxo Principal:**
  1. O técnico acessa o Painel de Bancada (Kanban) da oficina.
  2. O sistema exibe os contadores de máquinas aguardando bancada, em reparo e prontas.
  3. O técnico move a OS para o status `Em Diagnóstico`.
  4. Após averiguação mecânica, o técnico insere o laudo técnico e os itens orçados (mão de obra e peças necessárias).
  5. O técnico altera o status para `Aguardando Aprovação`.
- **Fluxo Alternativo (Aguardando Peça Externa):**
  - Se uma peça essencial não estiver no estoque, o técnico sinaliza o sub-estado `Aguardando Peça`. O sistema registra a data de solicitação e notifica o painel.
- **Pós-condições:** Histórico de status atualizado com carimbo de data, hora e responsável.

#### [CSU06 + CSU07] Emitir Orçamento e Disparar via WhatsApp
- **Ator Primário:** Atendente / Técnico.
- **Atores Secundários:** Cliente Final.
- **Pré-condições:** OS no status `Aguardando Aprovação` com itens de serviço e peças cadastrados.
- **Fluxo Principal:**
  1. O técnico clica na ação "Disparar Orçamento via WhatsApp".
  2. O sistema formata automaticamente uma mensagem padronizada contendo: número da OS, modelo da máquina, discriminação dos serviços, peças a trocar, valor total e o link direto para visualização detalhada.
  3. O sistema abre o link `wa.me` com a mensagem pronta e o técnico confirma o envio no WhatsApp (ADR-004).
  4. O cliente visualiza a proposta e confirma a execução do serviço.
  5. O técnico registra o aceite e transiciona a OS para `Em Bancada`.
- **Pós-condições:** Orçamento formalizado e registrado no histórico da OS.

#### [CSU08] Consulta Pública de Status de OS pelo Cliente
- **Ator Primário:** Cliente Final.
- **Pré-condições:** Ter acesso à internet via smartphone ou computador.
- **Fluxo Principal:**
  1. O cliente acessa a URL pública do portal de consulta.
  2. O cliente digita o Número da OS (ex: `OS-2026-0105`) e os 4 últimos dígitos do telefone celular cadastrado.
  3. O sistema autentica os dados e exibe a tela de acompanhamento com:
     - Dados do equipamento (marca e modelo).
     - Checklist de acessórios deixados.
     - Linha do tempo visual do status atual da máquina.
     - Laudo técnico e previsão estimada de conclusão.
     - Indicador claro: *"Sua máquina já está pronta para retirada no balcão!"* (caso esteja no status `Pronta`).
- **Fluxo de Exceção (Dados Divergentes):**
  - Se a combinação OS + dígitos não for localizada, ou se o limite de tentativas for excedido, o sistema exibe mensagem amigável e genérica, sem revelar se a OS existe.
- **Pós-condições:** Nenhuma alteração de estado no banco (operação estritamente idempotente de leitura).

#### [CSU11 + CSU09 + CSU10] Registrar Entrega, Pagamento e Emissão de Garantia
- **Ator Primário:** Atendente / Técnico.
- **Atores Secundários:** Cliente Final, Gateway Sandbox (só em PIX e cartão).
- **Pré-condições:** OS no status `Pronta` (ou `Recusada`, no fluxo alternativo).
- **Fluxo Principal:**
  1. O cliente comparece ao balcão para retirada da máquina.
  2. O técnico acessa a OS e confere presencialmente a devolução dos itens registrados no checklist.
  3. O técnico seleciona a forma de pagamento (PIX Sandbox, Cartão Sandbox ou Dinheiro).
  4. Caso PIX, o sistema gera o QR Code dinâmico do Mercado Pago Sandbox para simulação de liquidação.
  5. Com a liquidação confirmada (ou o pagamento em dinheiro registrado), a OS assume o status `Entregue`.
  6. O sistema emite o Termo de Garantia de 90 dias com código de verificação e oferece o envio do comprovante por link `wa.me`.
- **Fluxo Alternativo (OS Recusada):** O técnico confere a devolução dos itens do checklist e a OS assume `Entregue` sem pagamento de reparo e sem termo de garantia (RN04).
- **Pós-condições:** OS arquivada como concluída; ciclo de vida finalizado com sucesso.

---

## 4. Modelagem de Dados: Diagrama Entidade-Relacionamento (DER)

```mermaid
erDiagram
    CLIENTE ||--o{ EQUIPAMENTO : possui
    CLIENTE ||--o{ ORDEM_SERVICO : solicita
    EQUIPAMENTO ||--o{ ORDEM_SERVICO : vincula
    ORDEM_SERVICO ||--|| CHECKLIST_ACESSORIOS : registra
    ORDEM_SERVICO ||--o{ ITEM_SERVICO_PECA : contem
    ORDEM_SERVICO ||--o{ HISTORICO_STATUS : registra
    ORDEM_SERVICO ||--o{ PAGAMENTO : gera

    CLIENTE {
        uuid id PK
        string nome "Nome completo"
        string telefone "Telefone principal com DDD"
        string whatsapp "Número WhatsApp"
        string cpf_cnpj "Documento do cliente"
        text endereco "Endereço opcional"
        timestamp criado_em
    }

    EQUIPAMENTO {
        uuid id PK
        uuid cliente_id FK
        string tipo_maquina "domestica_mecanica | domestica_eletronica | industrial | overlock | bordar"
        string marca "Singer, Brother, Janome, Elgin, etc."
        string modelo "Modelo do fabricante"
        string numero_serie "Identificador de chassi"
        text estado_conservacao "Avarias estéticas prévias"
        timestamp criado_em
    }

    CHECKLIST_ACESSORIOS {
        uuid id PK
        uuid ordem_servico_id FK
        boolean pedal_eletrico "Deixou pedal de acionamento"
        boolean cabo_forca "Deixou cabo de força"
        boolean caixa_bobina "Deixou caixa de bobina"
        int quantidade_bobinas "Qtd de bobinas avulsas"
        boolean calcador_instalado "Calcador sapata padrão"
        text calcadores_adicionais "Calcador de zíper, bainha, etc."
        text bastidores_bordar "Medidas dos bastidores (10x10, 13x18)"
        text outros_acessorios "Carretéis de linha, tecidos de teste"
    }

    ORDEM_SERVICO {
        uuid id PK
        string numero_os UK "Formato OS-AAAA-XXXX"
        uuid cliente_id FK
        uuid equipamento_id FK
        string status "recebida | diagnostico | aguardando_aprovacao | em_bancada | aguardando_peca | pronta | entregue | cancelada"
        string classificacao_tempo "rapido_40min | complexo_4h (obrigatória, sem padrão)"
        text defeito_relatado "Descrição fornecida pelo cliente"
        text laudo_tecnico "Diagnóstico emitido pelo técnico"
        timestamp data_entrada
        timestamp previsao_entrega
        timestamp data_conclusao
        decimal valor_servicos
        decimal valor_pecas
        decimal valor_desconto
        decimal valor_total
    }

    ITEM_SERVICO_PECA {
        uuid id PK
        uuid ordem_servico_id FK
        string tipo "servico | peca"
        string descricao "Ex: Regulagem de lançadeira, Troca de correia"
        int quantidade
        decimal valor_unitario
        decimal subtotal
    }

    HISTORICO_STATUS {
        uuid id PK
        uuid ordem_servico_id FK
        string status_anterior
        string status_novo
        text observacao
        timestamp data_mudanca
        string responsavel "Nome do operador"
    }

    PAGAMENTO {
        uuid id PK
        uuid ordem_servico_id FK
        string metodo "pix | cartao_credito | cartao_debito | dinheiro"
        string status_transacao "pendente | aprovado | cancelado"
        string id_gateway_sandbox "ID retornado pelo Mercado Pago"
        decimal valor
        timestamp data_pagamento
    }
```

---

## 5. Diagramas UML do Sistema

### 5.1 Diagrama de Casos de Uso (UML)

```mermaid
flowchart LR
    Tecnico["fa:fa-user-cog Técnico / Atendente (Oficina)"]
    Cliente["fa:fa-user Cliente Final"]
    Gateway["fa:fa-credit-card Gateway Sandbox"]

    subgraph CosturaOS["Sistema CosturaOS"]
        UC01["CSU01: Cadastrar / Buscar Cliente"]
        UC02["CSU02: Cadastrar Máquina"]
        UC03["CSU03: Registrar Checklist Acessórios"]
        UC04["CSU04: Abrir OS e Triar Tempo (40min vs 4h)"]
        UC05["CSU05: Atualizar Fila de Bancada"]
        UC06["CSU06: Emitir Laudo e Orçamento"]
        UC07["CSU07: Disparar Orçamento via WhatsApp"]
        UC08["CSU08: Consultar Status de OS Público"]
        UC09["CSU09: Registrar Pagamento (Dinheiro / PIX / Cartão)"]
        UC10["CSU10: Emitir Termo de Garantia 90d"]
        UC11["CSU11: Registrar Entrega e Conferir Devolução"]
    end

    Tecnico --> UC01
    Tecnico --> UC02
    Tecnico --> UC03
    Tecnico --> UC04
    Tecnico --> UC05
    Tecnico --> UC06
    Tecnico --> UC07
    Tecnico --> UC09
    Tecnico --> UC10
    Tecnico --> UC11

    Cliente --> UC08
    Cliente -.->|Recebe mensagem| UC07

    UC09 -->|PIX / Cartão| Gateway

    UC04 -.->|«include»| UC01
    UC04 -.->|«include»| UC02
    UC04 -.->|«include»| UC03
    UC07 -.->|«extend»| UC06
    UC09 -.->|"«extend» [OS reparada]"| UC11
    UC10 -.->|"«extend» [OS reparada e quitada]"| UC11
```

### 5.2 Diagrama de Classes de Domínio (UML)

```mermaid
classDiagram
    class Cliente {
        +UUID id
        +String nome
        +String telefone
        +String whatsapp
        +String cpfCnpj
        +String endereco
        +DateTime criadoEm
        +cadastrar()
        +atualizar()
        +listarEquipamentos()
    }

    class Equipamento {
        +UUID id
        +UUID clienteId
        +TipoMaquina tipo
        +String marca
        +String modelo
        +String numeroSerie
        +String estadoConservacao
        +vincularCliente()
        +obterHistoricoOS()
    }

    class ChecklistAcessorios {
        +UUID id
        +UUID ordemServicoId
        +Boolean pedalEletrico
        +Boolean caboForca
        +Boolean caixaBobina
        +Int qtdBobinas
        +Boolean calcadorInstalado
        +String calcadoresAdicionais
        +String bastidoresBordar
        +String outrosItens
        +conferirEntrada()
        +conferirDevolucao()
    }

    class OrdemServico {
        +UUID id
        +String numeroOS
        +UUID clienteId
        +UUID equipamentoId
        +StatusOS status
        +ClassificacaoTempo tempoEstimado
        +String defeitoRelatado
        +String laudoTecnico
        +DateTime dataEntrada
        +DateTime previsaoEntrega
        +DateTime dataConclusao
        +Decimal valorTotal
        +abrirOS()
        +triarComplexidade()
        +adicionarItem()
        +atualizarStatus()
        +calcularTotal()
        +gerarComprovante()
    }

    class ItemServicoPeca {
        +UUID id
        +UUID ordemServicoId
        +TipoItem tipo
        +String descricao
        +Int quantidade
        +Decimal valorUnitario
        +Decimal subtotal
        +calcularSubtotal()
    }

    class HistoricoStatus {
        +UUID id
        +UUID ordemServicoId
        +StatusOS statusAnterior
        +StatusOS statusNovo
        +String observacao
        +DateTime dataMudanca
        +String responsavel
        +registrarTransicao()
    }

    class Pagamento {
        +UUID id
        +UUID ordemServicoId
        +MetodoPagamento metodo
        +StatusPagamento status
        +String idGatewaySandbox
        +Decimal valor
        +DateTime dataPagamento
        +gerarPixSandbox()
        +confirmarRecebimento()
    }

    Cliente "1" -- "0..*" Equipamento : possui
    Cliente "1" -- "0..*" OrdemServico : solicita
    Equipamento "1" -- "0..*" OrdemServico : objeto
    OrdemServico "1" *-- "1" ChecklistAcessorios : contem
    OrdemServico "1" *-- "0..*" ItemServicoPeca : discrimina
    OrdemServico "1" -- "1..*" HistoricoStatus : audita
    OrdemServico "1" -- "0..*" Pagamento : liquida
```

### 5.3 Diagrama de Sequência UML: Abertura de OS e Triagem de Bancada

```mermaid
sequenceDiagram
    autonumber
    actor Atendente as Atendente / Técnico
    participant UI as CosturaOS (Interface Web/Desktop)
    participant API as Backend Core (API TypeScript)
    participant DB as Banco de Dados (Supabase PostgreSQL)
    participant WPP as WhatsApp do Operador (link wa.me)

    Atendente->>UI: Informa telefone do cliente e dados da máquina
    UI->>API: POST /clientes/busca-ou-cria
    API->>DB: INSERT / SELECT cliente
    DB-->>API: Retorna Cliente (id, nome, whatsapp)

    Atendente->>UI: Preenche Checklist de Acessórios (pedal, calcador, bastidor)
    Atendente->>UI: Define complexidade (Rápido ~40min vs Complexo ~4h)
    UI->>API: POST /ordens-servico (clienteId, dadosMaquina, checklist, tempo)
    
    API->>DB: SELECT / INSERT INTO EQUIPAMENTO (por número de série)
    API->>DB: INSERT INTO ORDEM_SERVICO
    API->>DB: INSERT INTO CHECKLIST_ACESSORIOS
    API->>DB: INSERT INTO HISTORICO_STATUS (Recebida)
    DB-->>API: Confirma gravação com numero_os (OS-2026-0042)
    API-->>UI: Retorna OS gerada com sucesso

    UI->>UI: Monta link wa.me com o comprovante de recepção digital
    UI->>WPP: Abre o WhatsApp com a mensagem preenchida
    Atendente->>WPP: Confirma o envio ao cliente
    UI-->>Atendente: Exibe etiqueta para impressão e card no Painel Kanban
```
