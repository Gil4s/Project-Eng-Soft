---
title: "CosturaOS"
subtitle: "Documentação de Engenharia de Software: Visão, Requisitos e Modelagem"
author:
  - "Guilherme Silva Aguiar · João Victor Ferreira da Silva · Lucas Assis da Costa Pereira"
  - "Anderson da Cruz Almeida · Roniere Freire de Oliveira Junior"
date: "Universidade Federal Rural do Semi-Árido (UFERSA) · Engenharia de Software 2026.2 · Versão 3.2 · 09/11/2026"
lang: pt-BR
toc-title: "Sumário"
---

# Controle do documento {-}

## Histórico de revisões {-}

| Versão | Data       | Descrição                                                                                                   |
|--------|------------|-------------------------------------------------------------------------------------------------------------|
| 1.0    | 01/10/2026 | Planejamento do projeto: problema, processo de software, cronograma e tecnologias.                          |
| 2.0    | 02/11/2026 | Unidade II: requisitos, casos de uso, diagrama de classes e DER.                                            |
| 3.0    | 03/11/2026 | Reenvio: correções de modelagem, especificação completa dos casos de uso e diagramas refeitos no Lucidchart. |
| 3.1    | 03/11/2026 | Plataforma explícita no escopo: aplicativo desktop no balcão da oficina e portal web no celular do cliente.  |
| 3.2    | 09/11/2026 | Detalhamento dos casos de uso no template do SIGAA.                                                          |

## Equipe {-}

| Integrante                        | Papel no projeto                                                  |
|-----------------------------------|-------------------------------------------------------------------|
| Guilherme Silva Aguiar            | Tech Lead, arquiteto de software e Scrum Master                   |
| João Victor Ferreira da Silva     | Desenvolvedor frontend e UI/UX                                    |
| Lucas Assis da Costa Pereira      | Desenvolvedor full stack (regras de negócio e API)                |
| Anderson da Cruz Almeida          | Desenvolvedor full stack (fluxo da OS e bancada)                  |
| Roniere Freire de Oliveira Junior | Desenvolvedor full stack e representante do cliente               |

# Introdução

## Propósito

Este documento descreve o **CosturaOS**, um sistema de ordens de serviço para uma oficina de conserto de máquinas de costura e de bordar. Ele reúne, em um único lugar, a visão do produto, os requisitos levantados com o cliente e os modelos que orientam a implementação.

## Como o documento está organizado

| Entregável                         | Onde está       |
|------------------------------------|-----------------|
| Visão e escopo                     | Seção 2         |
| Levantamento de requisitos         | Seção 3         |
| Casos de uso (diagrama UML e detalhamento) | Seção 4 |
| Diagrama de classes (UML)          | Seção 5         |
| Diagrama Entidade-Relacionamento   | Seção 6         |
| Dicionário de dados completo       | Apêndice A      |

## Siglas

| Sigla | Significado                                            |
|-------|--------------------------------------------------------|
| OS    | Ordem de Serviço                                       |
| RF    | Requisito Funcional                                    |
| RNF   | Requisito Não Funcional                                |
| RN    | Regra de Negócio                                       |
| CSU   | Caso de Uso                                            |
| UML   | Unified Modeling Language (Linguagem de Modelagem Unificada) |
| DER   | Diagrama Entidade-Relacionamento                       |
| PK/FK | Chave primária / Chave estrangeira                     |
| CDC   | Código de Defesa do Consumidor (Lei nº 8.078/1990)     |

## Ferramentas

| Ferramenta  | Uso                                                        |
|-------------|------------------------------------------------------------|
| Lucidchart  | Diagramas UML (casos de uso e classes) e DER                |
| PlantUML    | Versão em texto dos diagramas, guardada no repositório      |
| GitHub      | Versionamento da documentação e do código                  |

# Visão e escopo

## Contexto

A oficina pertence ao pai de Roniere, integrante da equipe. Ela conserta máquinas de costura domésticas, industriais, overlocks e máquinas de bordar computadorizadas. Todo o controle é feito em papel: talão de recibo, caderno e etiqueta de fita crepe na máquina.

## O problema

| Problema                          | Impacto no dia a dia                                             | Como o CosturaOS resolve                                  |
|-----------------------------------|------------------------------------------------------------------|-----------------------------------------------------------|
| Acessórios se perdem              | Pedal, cabo, calcador e bastidor somem e geram atrito na devolução | Checklist digital obrigatório na entrada e na devolução   |
| Bancada lota sem controle         | A oficina aceita máquinas além do espaço físico                  | Painel de bancada com alerta de limite                    |
| Serviços rápidos e longos misturados | Um ajuste de 40 min espera atrás de um conserto de 4 h        | Triagem obrigatória na abertura (~40 min ou ~4 h)         |
| Interrupções no balcão            | Clientes ligam ou aparecem para perguntar se a máquina está pronta | Portal público de consulta e aviso pelo WhatsApp         |
| Sem histórico por máquina         | Retornos sem saber o que já foi trocado                          | Histórico de OS pelo número de série                      |

## Envolvidos

| Envolvido                         | Interesse no sistema                                                   |
|-----------------------------------|------------------------------------------------------------------------|
| Proprietário da oficina           | Organizar a bancada, evitar perdas e passar profissionalismo           |
| Atendente / Técnico               | Usuário principal: abre OS, faz o diagnóstico, conserta e entrega      |
| Cliente final                     | Saber o andamento sem ligar e receber a máquina completa e com garantia |
| Roniere (representante do cliente) | Leva as necessidades da oficina para a equipe e valida as entregas    |
| Equipe de desenvolvimento         | Construir o sistema dentro do prazo da disciplina                     |

## Antes e depois

| Hoje (sem sistema)                                   | Com o CosturaOS                                                  |
|------------------------------------------------------|------------------------------------------------------------------|
| Recibo em papel, sem lista de acessórios             | OS numerada com checklist de acessórios conferido                |
| Fila única, sem previsão                             | Fila separada em rápido (~40 min) e complexo (~4 h)              |
| Orçamento passado por telefone                       | Orçamento discriminado enviado ao WhatsApp com 1 clique          |
| Cliente liga para saber se ficou pronta              | Cliente consulta no celular com o número da OS                   |
| Garantia combinada de boca                           | Termo de garantia de 90 dias emitido na entrega                  |

## Objetivos

| Objetivo                                                            | Como medir                                       |
|---------------------------------------------------------------------|--------------------------------------------------|
| Abrir 100% das OS no sistema, sempre com checklist de acessórios    | Nenhuma OS sem checklist registrado              |
| Reduzir em pelo menos 70% as interrupções no balcão                 | Contagem de ligações e visitas antes e depois    |
| Enviar o orçamento ao cliente com 1 clique                          | Envio feito direto da tela da OS                 |
| Separar a fila de bancada por tempo de serviço e alertar a lotação  | Toda OS triada na abertura; alerta no limite     |
| Emitir o termo de garantia de 90 dias em toda entrega com reparo    | Termo gerado para 100% das OS entregues reparadas |

## Escopo

| Dentro do escopo                                              | Fora do escopo                                            |
|---------------------------------------------------------------|-----------------------------------------------------------|
| Aplicativo desktop (Tauri v2) no computador do balcão         | Emissão de nota fiscal (NF-e / NFC-e)                     |
| Login dos operadores da oficina                               |                                                           |
| Cadastro de clientes e máquinas                               | Controle de estoque e venda de produtos                   |
| Checklist de acessórios na entrada e na devolução             | Pagamentos reais (só ambiente de testes — Sandbox)        |
| Abertura de OS com triagem de tempo                           | Aplicativo mobile nas lojas (versão futura)               |
| Painel de bancada (Kanban) com alerta de capacidade           | API paga do WhatsApp Business                             |
| Laudo técnico e orçamento (mão de obra + peças)               |                                                           |
| Envio de orçamento e aviso pelo WhatsApp (link `wa.me`)       |                                                           |
| Portal público de consulta da OS, no navegador do celular     |                                                           |
| Registro de pagamento (dinheiro, PIX e cartão em Sandbox)     |                                                           |
| Termo de garantia de 90 dias e histórico por número de série  |                                                           |

## Premissas e restrições

- Entrega final do projeto em **20/11/2026**, 17 dias antes do fim das aulas (07/12/2026).
- A oficina usa o sistema no **computador do balcão**, como aplicativo desktop (Tauri v2, em Rust). O cliente usa o **portal pelo navegador do celular**, sem instalar aplicativo. As duas pontas usam o mesmo código web (React) e o mesmo banco centralizado no Supabase, que alimenta o portal.
- Pagamentos com PIX e cartão rodam apenas no **Sandbox do Mercado Pago**; dinheiro é registrado direto no balcão.
- O WhatsApp é usado por **link `wa.me`** com a mensagem pronta: o operador revisa e envia. Não há custo de API.
- Banco de dados PostgreSQL no **Supabase**, no plano gratuito.
- Equipe de 5 estudantes com dedicação parcial (8 a 12 horas por semana).

## Riscos principais

| Risco                                           | Como reduzimos                                                      |
|-------------------------------------------------|---------------------------------------------------------------------|
| Prazo curto para implementar tudo               | Entregas por prioridade: primeiro os requisitos essenciais          |
| Pouca disponibilidade da equipe                 | Dailies assíncronas e reunião semanal fixa                          |
| Requisito mal entendido                         | Validação contínua com o Roniere e com a oficina                    |
| Limites dos serviços gratuitos (Supabase, Vercel) | Uso enxuto de recursos e dados de teste pequenos                   |

# Levantamento de requisitos

## Como os requisitos foram levantados

Os requisitos vieram de uma **entrevista estruturada**, feita em 29/09/2026 com Roniere Freire de Oliveira Junior, representante do cliente e filho do proprietário. A equipe também analisou o processo atual da oficina, feito em papel. A tabela resume as respostas.

| Tema                       | O que a oficina relatou                                                              |
|----------------------------|---------------------------------------------------------------------------------------|
| Controle atual             | Talão de papel e cadernos, com risco de perder informação                             |
| Identificação da máquina   | Fita crepe ou etiqueta com o nome do cliente e o número da OS                         |
| Volume e espaço            | Não há limite de pedidos; o gargalo é o espaço físico da bancada                      |
| Tipos de serviço           | Rápidos (~40 min, retas e overlocks) e complexos (~4 h, máquinas de bordar)            |
| Acessórios                 | Pedais, cabos, bastidores e calcadores deixados geram atrito sem checklist           |
| Orçamento                  | O técnico orça depois de desmontar e avisa pelo WhatsApp                              |
| Peças                      | Peças comuns em estoque; as de bordadeiras vêm sob encomenda                          |
| Comunicação                | Clientes interrompem para saber se ficou pronta; consulta por link resolveria         |
| Pagamento e garantia       | Predomínio de PIX e dinheiro; garantia padrão de 90 dias (CDC)                         |

## Requisitos funcionais

| ID   | Requisito                     | Descrição                                                                                                   | Prioridade |
|------|-------------------------------|-------------------------------------------------------------------------------------------------------------|------------|
| RF01 | Autenticação                  | Operadores e técnicos entram no sistema com e-mail e senha.                                                 | Essencial  |
| RF02 | Cadastro de clientes          | Cadastrar e buscar clientes por telefone/WhatsApp, nome e CPF/CNPJ.                                         | Essencial  |
| RF03 | Cadastro de máquinas          | Cadastrar máquinas do cliente com tipo, marca, modelo e número de série.                                    | Essencial  |
| RF04 | Checklist de acessórios       | Registrar os acessórios deixados na entrada e conferi-los na devolução.                                    | Essencial  |
| RF05 | Abertura de OS                | Gerar número único de OS (ex.: OS-2026-0042) ligando cliente, máquina e defeito relatado.                   | Essencial  |
| RF06 | Triagem de tempo              | Classificar a OS como Serviço Rápido (~40 min) ou Serviço Complexo (~4 h).                                  | Essencial  |
| RF07 | Estados da OS                 | Controlar o ciclo Recebida → Em Diagnóstico → Aguardando Aprovação → Em Bancada → Pronta → Entregue, com os desvios Aguardando Peça e Recusada. | Essencial |
| RF08 | Painel de bancada             | Exibir o Kanban da oficina e alertar quando a bancada atingir o limite.                                     | Importante |
| RF09 | Laudo e orçamento             | Registrar o laudo e discriminar mão de obra e peças, com desconto opcional.                                 | Essencial  |
| RF10 | Envio pelo WhatsApp           | Gerar link `wa.me` com a mensagem pronta do orçamento e do aviso de máquina pronta.                         | Importante |
| RF11 | Portal público                | Página onde o cliente vê o status e o laudo com o número da OS e os 4 últimos dígitos do celular.           | Essencial  |
| RF12 | Pagamento                     | Registrar pagamento em dinheiro, PIX ou cartão; PIX e cartão simulados no Sandbox do Mercado Pago.          | Desejável  |
| RF13 | Termo de garantia             | Emitir comprovante de entrega e termo de garantia de 90 dias (CDC, art. 26, II).                             | Importante |
| RF14 | Histórico por número de série | Consultar as manutenções e peças trocadas de uma máquina pelo número de série.                             | Importante |

## Requisitos não funcionais

| ID    | Categoria       | Requisito                                                                                         | Como verificar                                          |
|-------|-----------------|---------------------------------------------------------------------------------------------------|---------------------------------------------------------|
| RNF01 | Desempenho      | O aplicativo desktop (Tauri v2) usa menos de 50 MB de memória RAM.                                | Gerenciador de Tarefas com o aplicativo em uso          |
| RNF02 | Tempo de resposta | A consulta no portal público responde em menos de 800 ms em rede 4G.                            | Ferramentas do navegador com perfil de rede 4G          |
| RNF03 | Usabilidade     | A interface se adapta de celulares (360 px) a monitores Full HD (1920 px).                        | Teste nas larguras 360, 768, 1366 e 1920 px             |
| RNF04 | Segurança       | O portal exige número da OS + 4 dígitos, limita a 5 tentativas a cada 15 min por IP e responde com mensagem genérica; o banco só libera dados a operadores autenticados. | Tentativas inválidas seguidas e acesso sem login ao banco |
| RNF05 | Persistência    | Dados guardados em PostgreSQL na nuvem (Supabase), com backup gerenciado.                         | Painel do Supabase                                      |
| RNF06 | Manutenibilidade | Código em TypeScript no modo estrito.                                                            | `strict: true` no `tsconfig` e build sem erros          |

## Regras de negócio

| ID   | Regra                          | Descrição                                                                                                     |
|------|--------------------------------|---------------------------------------------------------------------------------------------------------------|
| RN01 | Checklist obrigatório          | A OS só passa para Em Diagnóstico com o checklist confirmado. Na entrega, os itens são conferidos de novo com o cliente. |
| RN02 | Triagem obrigatória            | Toda OS é classificada na abertura: Rápido (~40 min, entrega em até 24 h) ou Complexo (~4 h, prazo conforme as peças). |
| RN03 | Aprovação do orçamento         | A OS só vai para Em Bancada depois que o cliente aprova o orçamento, pelo WhatsApp ou no balcão.             |
| RN04 | Aguardando peça                | Se faltar peça no estoque, a OS fica em Aguardando Peça e o relógio de prazo para.                            |
| RN05 | Limite da bancada              | Ao atingir o limite configurado (ex.: 8 máquinas), o painel mostra um alerta para priorizar as OS quase prontas. |
| RN06 | Garantia de 90 dias            | Todo serviço concluído e pago tem garantia de 90 dias a partir da retirada, cobrindo a mão de obra e as peças trocadas. OS recusada não gera garantia. |
| RN07 | Consulta pública protegida     | A consulta exige o número da OS e os 4 últimos dígitos do celular cadastrado.                                 |
| RN08 | Formas de pagamento            | O pagamento pode ser em dinheiro no balcão ou por PIX/cartão no Sandbox do Mercado Pago.                      |

## Rastreabilidade

A tabela liga cada requisito funcional ao caso de uso que o atende e às regras de negócio envolvidas.

| Requisito | Caso de uso                         | Regras       |
|-----------|-------------------------------------|--------------|
| RF01      | Pré-condição de todos os casos de uso do técnico | —   |
| RF02      | CSU01                               | —            |
| RF03      | CSU02                               | —            |
| RF04      | CSU03, CSU11                        | RN01         |
| RF05      | CSU04                               | —            |
| RF06      | CSU04                               | RN02         |
| RF07      | CSU05                               | RN03, RN04   |
| RF08      | CSU05                               | RN05         |
| RF09      | CSU06                               | RN03         |
| RF10      | CSU07                               | —            |
| RF11      | CSU08                               | RN07         |
| RF12      | CSU09                               | RN08         |
| RF13      | CSU10                               | RN06         |
| RF14      | CSU02                               | —            |

# Casos de uso

## Atores

| Ator                          | Tipo            | Descrição                                                                                   |
|-------------------------------|-----------------|---------------------------------------------------------------------------------------------|
| Atendente / Técnico           | Principal       | Opera o sistema na oficina: atende, abre OS, conserta, orça e entrega.                      |
| Cliente Final                 | Principal       | Consulta a OS no portal e recebe as mensagens pelo WhatsApp.                                |
| Gateway Sandbox (Mercado Pago) | Sistema externo | Gera e confirma cobranças de PIX e cartão. Não participa de pagamentos em dinheiro.        |

## Diagrama de casos de uso

![Figura 1 — Diagrama de casos de uso do CosturaOS](img/01-casos-de-uso.png){width=100%}

**Como ler o diagrama:**

- **«include»:** o caso de uso base **sempre** executa o incluído. Abrir uma OS (CSU04) sempre passa por cliente (CSU01), máquina (CSU02) e checklist (CSU03).
- **«extend»:** comportamento **opcional ou condicional**, que aponta para o caso base. O envio pelo WhatsApp (CSU07) estende o orçamento (CSU06). O pagamento (CSU09) e a garantia (CSU10) estendem a entrega (CSU11) só quando a OS foi reparada.

## Lista de casos de uso

| Código | Caso de uso                         | Ator principal       | Requisitos   |
|--------|-------------------------------------|----------------------|--------------|
| CSU01  | Cadastrar / Buscar Cliente          | Atendente / Técnico  | RF02         |
| CSU02  | Cadastrar Máquina                   | Atendente / Técnico  | RF03, RF14   |
| CSU03  | Registrar Checklist de Acessórios   | Atendente / Técnico  | RF04         |
| CSU04  | Abrir OS e Triar Tempo              | Atendente / Técnico  | RF05, RF06   |
| CSU05  | Gerenciar Fila de Bancada           | Atendente / Técnico  | RF07, RF08   |
| CSU06  | Emitir Laudo e Orçamento            | Atendente / Técnico  | RF09         |
| CSU07  | Enviar Orçamento pelo WhatsApp      | Atendente / Técnico  | RF10         |
| CSU08  | Consultar Status da OS (Portal)     | Cliente Final        | RF11         |
| CSU09  | Registrar Pagamento                 | Atendente / Técnico  | RF12         |
| CSU10  | Emitir Termo de Garantia 90 dias    | Atendente / Técnico  | RF13         |
| CSU11  | Registrar Entrega e Conferir Devolução | Atendente / Técnico | RF04, RF13 |

## Detalhamento dos casos de uso

Cada caso de uso segue o template de Detalhamento de Casos de Uso disponibilizado no SIGAA. As marcas A1, E1 e ED1 nos passos apontam para o fluxo alternativo, o fluxo de exceção e a estrutura de dados do mesmo caso de uso.

### CSU01 — Cadastrar / Buscar Cliente

**ID:** CSU01 · **NOME:** Cadastrar / Buscar Cliente\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** No aplicativo desktop do balcão, o atendente localiza o cliente pelo telefone/WhatsApp, nome ou CPF/CNPJ. Se o cliente não existir, ele é cadastrado na hora, sem interromper o atendimento.

**TRIGGER:** O atendente inicia o atendimento de um cliente no balcão.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).

**PÓS-CONDIÇÕES:**

- POS-1: O cliente está selecionado e disponível para a abertura da OS.

**FLUXO PRINCIPAL:**

1. O atendente digita telefone/WhatsApp, nome ou CPF/CNPJ.
2. O sistema mostra os clientes encontrados (A1) (ED1).
3. O atendente seleciona o cliente.

**FLUXO ALTERNATIVO:**

*A1) Cliente não encontrado*

1. O atendente informa os dados do cliente novo (ED1).
2. O sistema salva o cadastro (E1).
3. Retorne ao passo 3.

**FLUXO DE EXCEÇÃO:**

*E1) Campo obrigatório não preenchido*

1. O sistema indica os campos que faltam.
2. Retorne ao passo 1 de A1.

**REGRAS DE NEGÓCIO:**

—

**ESTRUTURA DE DADOS:**

*ED1) Dados do cliente*

- Nome (obrigatório)
- Telefone (obrigatório)
- WhatsApp (obrigatório; os 4 últimos dígitos dão acesso ao portal)
- CPF/CNPJ (opcional)
- Endereço (opcional)

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** A cada atendimento no balcão, antes de abrir uma OS.\
**OUTRAS INFORMAÇÕES:** Incluído por CSU04. Requisito: RF02.

### CSU02 — Cadastrar Máquina

**ID:** CSU02 · **NOME:** Cadastrar Máquina\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente seleciona uma máquina já cadastrada do cliente ou cadastra uma nova. Se a máquina já passou pela oficina, o sistema mostra o histórico pelo número de série.

**TRIGGER:** O cliente foi identificado e o atendente passa para o registro da máquina.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: O cliente foi identificado (CSU01).

**PÓS-CONDIÇÕES:**

- POS-1: A máquina está vinculada ao cliente e disponível para a OS.

**FLUXO PRINCIPAL:**

1. O sistema lista as máquinas do cliente (A1).
2. O atendente seleciona a máquina (A2).

**FLUXO ALTERNATIVO:**

*A1) Máquina nova*

1. O atendente informa os dados da máquina (ED1).
2. O sistema salva a máquina e a vincula ao cliente.
3. Retorne ao passo 2.

*A2) Máquina que já veio antes*

1. O sistema localiza o número de série e mostra o histórico de OS e peças trocadas (RF14).

**FLUXO DE EXCEÇÃO:**

—

**REGRAS DE NEGÓCIO:**

—

**ESTRUTURA DE DADOS:**

*ED1) Dados da máquina*

- Tipo (doméstica, industrial, overlock/interlock, galoneira, bordadeira computadorizada, outra)
- Marca
- Modelo
- Número de série (opcional; base do histórico)
- Estado de conservação (avarias já existentes na entrada)

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** A cada OS aberta.\
**OUTRAS INFORMAÇÕES:** Incluído por CSU04. Requisitos: RF03, RF14.

### CSU03 — Registrar Checklist de Acessórios

**ID:** CSU03 · **NOME:** Registrar Checklist de Acessórios\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente registra, junto com o cliente, os acessórios deixados com a máquina. O registro serve de prova na devolução (CSU11).

**TRIGGER:** O atendente chega à etapa de acessórios na abertura da OS.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS está sendo aberta (CSU04), com cliente e máquina definidos.

**PÓS-CONDIÇÕES:**

- POS-1: O checklist de entrada está registrado com data e hora.
- POS-2: A OS pode avançar para Em Diagnóstico (RN01).

**FLUXO PRINCIPAL:**

1. O sistema mostra a lista de acessórios (ED1).
2. O atendente marca os itens, conferindo com o cliente.
3. O atendente confirma o checklist (E1).
4. O sistema grava a conferência com data e hora.

**FLUXO ALTERNATIVO:**

—

**FLUXO DE EXCEÇÃO:**

*E1) Checklist não confirmado*

1. O sistema mantém a OS em Recebida e impede o avanço para Em Diagnóstico (RN01).

**REGRAS DE NEGÓCIO:**

- RN01) A OS só passa para Em Diagnóstico com o checklist confirmado. Na entrega, os itens são conferidos de novo com o cliente.

**ESTRUTURA DE DADOS:**

*ED1) Acessórios*

- Pedal elétrico (sim/não)
- Cabo de força (sim/não)
- Caixa de bobina (sim/não)
- Quantidade de bobinas
- Calcador padrão instalado (sim/não)
- Calcadores adicionais
- Bastidores de bordar e medidas
- Outros itens

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** A cada OS aberta.\
**OUTRAS INFORMAÇÕES:** Incluído por CSU04 e conferido de novo em CSU11. Requisito: RF04.

### CSU04 — Abrir OS e Triar Tempo

**ID:** CSU04 · **NOME:** Abrir OS e Triar Tempo\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente registra a entrada da máquina: cliente, máquina, defeito relatado, acessórios e a triagem do serviço em Rápido (~40 min) ou Complexo (~4 h). O sistema gera o número único da OS, que o cliente usa depois no portal.

**TRIGGER:** O cliente entrega uma máquina para conserto no balcão.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).

**PÓS-CONDIÇÕES:**

- POS-1: A OS está criada com número único e status Recebida.
- POS-2: O histórico da OS começa com o registro Recebida.
- POS-3: A OS entra na fila da bancada.

**FLUXO PRINCIPAL:**

1. Executar CSU01.
2. Executar CSU02.
3. O atendente descreve o defeito relatado pelo cliente.
4. Executar CSU03.
5. O atendente classifica o serviço como Rápido (~40 min) ou Complexo (~4 h) (RN02) (E1).
6. O sistema gera o número da OS e grava tudo com status Recebida (ED1).
7. O sistema oferece o envio do comprovante de entrada pelo WhatsApp.

**FLUXO ALTERNATIVO:**

—

**FLUXO DE EXCEÇÃO:**

*E1) Triagem não informada*

1. O sistema não grava a OS e pede a classificação.
2. Retorne ao passo 5.

**REGRAS DE NEGÓCIO:**

- RN01) A OS só passa para Em Diagnóstico com o checklist confirmado.
- RN02) Toda OS é classificada na abertura: Rápido (~40 min, entrega em até 24 h) ou Complexo (~4 h, prazo conforme as peças).

**ESTRUTURA DE DADOS:**

*ED1) Dados da OS*

- Número da OS (ex.: OS-2026-0042)
- Cliente e máquina
- Defeito relatado
- Classificação de tempo
- Data de entrada
- Previsão de entrega

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Sempre que uma máquina chega à oficina.\
**OUTRAS INFORMAÇÕES:** Inclui CSU01, CSU02 e CSU03. Requisitos: RF05, RF06.

### CSU05 — Gerenciar Fila de Bancada

**ID:** CSU05 · **NOME:** Gerenciar Fila de Bancada\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente acompanha as OS no painel Kanban do aplicativo e move cada uma pelo fluxo de trabalho. Cada mudança fica no histórico e aparece para o cliente no portal.

**TRIGGER:** O atendente abre o painel da bancada.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: Existe ao menos uma OS aberta.

**PÓS-CONDIÇÕES:**

- POS-1: O status da OS está atualizado.
- POS-2: A mudança está registrada no histórico, com data e responsável.

**FLUXO PRINCIPAL:**

1. O atendente abre o painel Kanban.
2. O sistema mostra as OS por status e a ocupação da bancada (A1).
3. O atendente move a OS para o próximo status permitido (A2) (E1).
4. O sistema registra a mudança no histórico (ED1).

**FLUXO ALTERNATIVO:**

*A1) Bancada lotada*

1. Ao atingir o limite configurado, o sistema exibe um alerta para priorizar as OS quase prontas (RN05).

*A2) Falta de peça*

1. O atendente move a OS para Aguardando Peça, e o relógio de prazo para (RN04).
2. Quando a peça chega, a OS volta para Em Bancada.

**FLUXO DE EXCEÇÃO:**

*E1) Mudança de status não permitida*

1. O sistema recusa a mudança e mantém o status atual (ex.: ir para Em Bancada sem orçamento aprovado, RN03).

**REGRAS DE NEGÓCIO:**

- RN03) A OS só vai para Em Bancada depois que o cliente aprova o orçamento.
- RN04) Se faltar peça, a OS fica em Aguardando Peça e o relógio de prazo para.
- RN05) Ao atingir o limite da bancada (ex.: 8 máquinas), o painel mostra um alerta.

**ESTRUTURA DE DADOS:**

*ED1) Registro de histórico*

- Status anterior
- Status novo
- Data da mudança
- Responsável
- Observação

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Várias vezes ao dia, a cada mudança de etapa de uma OS.\
**OUTRAS INFORMAÇÕES:** Ciclo: Recebida → Em Diagnóstico → Aguardando Aprovação → Em Bancada → Pronta → Entregue, com os desvios Aguardando Peça e Recusada. Requisitos: RF07, RF08.

### CSU06 — Emitir Laudo e Orçamento

**ID:** CSU06 · **NOME:** Emitir Laudo e Orçamento\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O técnico registra o diagnóstico (laudo) e monta o orçamento com serviços e peças. O sistema calcula subtotais, desconto e total, e a OS aguarda a decisão do cliente.

**TRIGGER:** O técnico conclui o diagnóstico da máquina.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS está Em Diagnóstico, com checklist confirmado (RN01).

**PÓS-CONDIÇÕES:**

- POS-1: Laudo e orçamento estão registrados.
- POS-2: A decisão do cliente está anotada: aprovado ou recusado.

**FLUXO PRINCIPAL:**

1. O técnico escreve o laudo.
2. O técnico adiciona os itens: serviços e peças, com quantidade e valor unitário (ED1).
3. O sistema calcula subtotais, desconto e total.
4. A OS passa para Aguardando Aprovação.
5. O atendente registra a decisão do cliente (A1) (A2).

**FLUXO ALTERNATIVO:**

*A1) Orçamento aprovado*

1. O atendente registra o aceite, recebido pelo WhatsApp ou no balcão.
2. A OS vai para Em Bancada (RN03).

*A2) Orçamento recusado*

1. A OS vai para Recusada e aguarda a retirada (CSU11).

**FLUXO DE EXCEÇÃO:**

—

**REGRAS DE NEGÓCIO:**

- RN03) A OS só vai para Em Bancada depois que o cliente aprova o orçamento.

**ESTRUTURA DE DADOS:**

*ED1) Item do orçamento*

- Tipo (serviço ou peça)
- Descrição
- Quantidade
- Valor unitário
- Subtotal

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Uma vez por OS, depois do diagnóstico.\
**OUTRAS INFORMAÇÕES:** Ponto de extensão: envio do orçamento pelo WhatsApp (CSU07). Requisito: RF09.

### CSU07 — Enviar Orçamento pelo WhatsApp

**ID:** CSU07 · **NOME:** Enviar Orçamento pelo WhatsApp\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** Cliente Final (recebe a mensagem)

**DESCRIÇÃO:** O sistema monta a mensagem do orçamento e abre o WhatsApp com o texto pronto; o atendente confere e envia ao cliente.

**TRIGGER:** O atendente aciona "Enviar pelo WhatsApp" na tela da OS.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: O orçamento está registrado (CSU06).
- PRE-3: O cliente tem WhatsApp cadastrado.

**PÓS-CONDIÇÕES:**

- POS-1: O envio está anotado no histórico da OS.

**FLUXO PRINCIPAL:**

1. O atendente aciona "Enviar pelo WhatsApp".
2. O sistema monta a mensagem (ED1).
3. O sistema abre o link wa.me com a mensagem preenchida.
4. O atendente confere e envia.

**FLUXO ALTERNATIVO:**

—

**FLUXO DE EXCEÇÃO:**

—

**REGRAS DE NEGÓCIO:**

—

**ESTRUTURA DE DADOS:**

*ED1) Mensagem*

- Número da OS
- Máquina
- Itens do orçamento
- Total
- Link do portal do cliente

**PRIORIDADE:** Média\
**FREQUÊNCIA DE USO:** Uma vez por orçamento; o mesmo envio avisa quando a máquina fica pronta (RF10).\
**OUTRAS INFORMAÇÕES:** Estende CSU06. Usa link wa.me, sem API paga do WhatsApp. Requisito: RF10.

### CSU08 — Consultar Status da OS (Portal Público)

**ID:** CSU08 · **NOME:** Consultar Status da OS (Portal Público)\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Cliente Final · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O cliente que deixou a máquina consulta, numa página web simples, em que etapa está o conserto e a previsão de entrega, sem ligar para a oficina. A página lê o mesmo banco centralizado (Supabase) que o aplicativo do balcão atualiza.

**TRIGGER:** O cliente abre o portal no navegador do celular.

**PRÉ-CONDIÇÕES:**

- PRE-1: O cliente tem o número da OS, recebido no comprovante de entrada.
- PRE-2: O celular do cliente está cadastrado.

**PÓS-CONDIÇÕES:**

- POS-1: Nenhum dado é alterado (somente leitura).

**FLUXO PRINCIPAL:**

1. O cliente abre o portal.
2. O cliente informa o número da OS e os 4 últimos dígitos do celular (RN07) (E1).
3. O sistema mostra a máquina, o status, o laudo e a previsão de entrega (ED1) (A1).

**FLUXO ALTERNATIVO:**

*A1) OS Pronta*

1. O sistema avisa que a máquina pode ser retirada.

**FLUXO DE EXCEÇÃO:**

*E1) Dados errados ou excesso de tentativas*

1. O sistema mostra uma mensagem genérica, sem dizer se a OS existe.
2. O portal limita a 5 tentativas a cada 15 minutos por IP (RNF04).

**REGRAS DE NEGÓCIO:**

- RN07) A consulta exige o número da OS e os 4 últimos dígitos do celular cadastrado.

**ESTRUTURA DE DADOS:**

*ED1) Dados exibidos*

- Máquina (tipo, marca e modelo)
- Status atual
- Laudo
- Previsão de entrega

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** A qualquer momento, por clientes com OS em aberto.\
**OUTRAS INFORMAÇÕES:** Página web responsiva, sem instalar aplicativo. Requisitos: RF11, RNF02 e RNF04.

### CSU09 — Registrar Pagamento (Dinheiro / PIX / Cartão)

**ID:** CSU09 · **NOME:** Registrar Pagamento (Dinheiro / PIX / Cartão)\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** Gateway Sandbox (Mercado Pago), só PIX e cartão

**DESCRIÇÃO:** O atendente registra a quitação da OS em dinheiro, PIX ou cartão. PIX e cartão são simulados no Sandbox do Mercado Pago.

**TRIGGER:** Na entrega da máquina reparada, o atendente aciona "Registrar pagamento".

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS foi reparada (status Pronta).

**PÓS-CONDIÇÕES:**

- POS-1: O pagamento está registrado (RN08).
- POS-2: Com o pagamento aprovado, a OS está quitada.

**FLUXO PRINCIPAL:**

1. O atendente escolhe a forma de pagamento: dinheiro (A1), PIX ou cartão (A2).
2. Com o pagamento aprovado, o sistema marca a OS como quitada (ED1).

**FLUXO ALTERNATIVO:**

*A1) Dinheiro*

1. O atendente registra o valor recebido.

*A2) PIX ou cartão*

1. O sistema gera a cobrança no Sandbox.
2. O sistema aguarda a confirmação do gateway (E1).

**FLUXO DE EXCEÇÃO:**

*E1) Pagamento recusado*

1. O sistema registra a tentativa como recusada.
2. O atendente escolhe outra forma; retorne ao passo 1.

**REGRAS DE NEGÓCIO:**

- RN08) O pagamento pode ser em dinheiro no balcão ou por PIX/cartão no Sandbox do Mercado Pago.

**ESTRUTURA DE DADOS:**

*ED1) Pagamento*

- Método (PIX, cartão de crédito, cartão de débito, dinheiro)
- Status (pendente, aprovado, recusado, reembolsado)
- Valor
- ID da transação no Sandbox
- Data do pagamento

**PRIORIDADE:** Baixa\
**FREQUÊNCIA DE USO:** Uma vez por OS reparada, na entrega (mais de uma se houver recusa).\
**OUTRAS INFORMAÇÕES:** Estende CSU11 quando a OS foi reparada. Requisito: RF12.

### CSU10 — Emitir Termo de Garantia 90 dias

**ID:** CSU10 · **NOME:** Emitir Termo de Garantia 90 dias\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O sistema gera o termo de garantia legal de 90 dias do serviço, com os itens cobertos e a validade.

**TRIGGER:** O pagamento da OS reparada é aprovado na entrega.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS foi reparada e está quitada (RN06).

**PÓS-CONDIÇÕES:**

- POS-1: O termo de garantia está emitido e entregue ao cliente.

**FLUXO PRINCIPAL:**

1. O sistema gera o termo com os dados da OS, os itens cobertos, a data de retirada e a validade de 90 dias (ED1) (E1).
2. O atendente imprime o termo ou envia pelo WhatsApp.

**FLUXO ALTERNATIVO:**

—

**FLUXO DE EXCEÇÃO:**

*E1) OS recusada ou não quitada*

1. O sistema não gera o termo (RN06).

**REGRAS DE NEGÓCIO:**

- RN06) Todo serviço concluído e pago tem garantia de 90 dias a partir da retirada, cobrindo a mão de obra e as peças trocadas. OS recusada não gera garantia.

**ESTRUTURA DE DADOS:**

*ED1) Termo de garantia*

- Número da OS
- Cliente e máquina
- Serviços e peças cobertos
- Data de retirada
- Validade de 90 dias (CDC, art. 26, II)

**PRIORIDADE:** Média\
**FREQUÊNCIA DE USO:** Uma vez por OS reparada e paga.\
**OUTRAS INFORMAÇÕES:** Estende CSU11 quando a OS foi reparada e quitada. Requisito: RF13.

### CSU11 — Registrar Entrega e Conferir Devolução

**ID:** CSU11 · **NOME:** Registrar Entrega e Conferir Devolução\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente devolve a máquina conferindo, junto com o cliente, os acessórios registrados na entrada. Se a OS foi reparada, registra o pagamento e emite a garantia.

**TRIGGER:** O cliente chega ao balcão para retirar a máquina.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS está Pronta ou Recusada.

**PÓS-CONDIÇÕES:**

- POS-1: A devolução dos acessórios está conferida.
- POS-2: A OS está Entregue e o ciclo encerrado.

**FLUXO PRINCIPAL:**

1. O sistema mostra os acessórios registrados na entrada (ED1).
2. O atendente confere cada item com o cliente (RN01).
3. O atendente registra o pagamento (CSU09) (A1).
4. O sistema emite o termo de garantia (CSU10).
5. A OS passa para Entregue.

**FLUXO ALTERNATIVO:**

*A1) OS recusada*

1. Depois da conferência dos acessórios, a OS passa para Entregue, sem cobrança de reparo e sem garantia.

**FLUXO DE EXCEÇÃO:**

—

**REGRAS DE NEGÓCIO:**

- RN01) Na entrega, os itens do checklist são conferidos de novo com o cliente.
- RN06) OS recusada não gera garantia.

**ESTRUTURA DE DADOS:**

*ED1) Conferência de devolução*

- Os mesmos itens do checklist de entrada (CSU03)
- Data e hora da conferência na devolução

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Uma vez por OS, na retirada.\
**OUTRAS INFORMAÇÕES:** Pagamento (CSU09) e garantia (CSU10) estendem este caso de uso. Requisitos: RF04, RF13.

# Diagrama de classes

## Diagrama

![Figura 2 — Diagrama de classes de domínio do CosturaOS](img/02-diagrama-classes.png){width=100%}

O diagrama mostra os atributos e operações principais de cada classe. A lista completa de campos está no dicionário de dados (Apêndice A).

## Classes

| Classe              | Responsabilidade                                                         |
|---------------------|--------------------------------------------------------------------------|
| OrdemServico        | Centro do sistema: guarda status, triagem, defeito, laudo e valores; muda de estado e calcula o total. |
| Cliente             | Dono da máquina; é encontrado pelo telefone.                             |
| Equipamento         | Máquina do cliente; guarda o número de série e o histórico de OS.        |
| ChecklistAcessorios | Lista de acessórios conferida na entrada e na devolução.                 |
| ItemServicoPeca     | Linha do orçamento: um serviço ou uma peça, com quantidade e valor.       |
| HistoricoStatus     | Registro de cada mudança de status (auditoria).                          |
| Pagamento           | Recebimento da OS em dinheiro, PIX ou cartão.                            |

## Relacionamentos

| Relação                                   | Multiplicidade | Leitura                                                   |
|-------------------------------------------|----------------|-----------------------------------------------------------|
| Cliente — Equipamento                     | 1 para 0..*    | Um cliente possui zero ou mais máquinas.                  |
| Cliente — OrdemServico                    | 1 para 0..*    | Um cliente solicita zero ou mais OS.                      |
| Equipamento — OrdemServico                | 1 para 0..*    | Uma máquina é objeto de zero ou mais OS.                  |
| OrdemServico ◆ ChecklistAcessorios        | 1 para 1       | Composição: o checklist não existe sem a OS.              |
| OrdemServico ◆ ItemServicoPeca            | 1 para 0..*    | Composição: a OS nasce sem itens; eles entram no diagnóstico. |
| OrdemServico — HistoricoStatus            | 1 para 1..*    | A OS registra pelo menos a mudança inicial (Recebida).    |
| OrdemServico — Pagamento                  | 1 para 0..*    | Uma OS pode ter zero ou mais pagamentos.                  |

## Enumerações

| Tipo             | Valores                                                                                         |
|------------------|-------------------------------------------------------------------------------------------------|
| StatusOS         | Recebida, Em Diagnóstico, Aguardando Aprovação, Em Bancada, Aguardando Peça, Pronta, Entregue, Recusada |
| TipoTempo        | Rápido (~40 min), Complexo (~4 h)                                                               |
| TipoMaquina      | Doméstica mecânica, doméstica eletrônica, industrial reta, overlock/interlock, galoneira, bordadeira computadorizada, outra |
| TipoItem         | Serviço, Peça                                                                                   |
| MetodoPagamento  | PIX, cartão de crédito, cartão de débito, dinheiro                                              |
| StatusPagamento  | Pendente, Aprovado, Recusado, Reembolsado                                                       |

# Diagrama Entidade-Relacionamento

## Diagrama

![Figura 3 — DER lógico do CosturaOS (colunas principais)](img/05-der-logico.png){width=100%}

A figura mostra as chaves e as colunas principais de cada tabela, com os mesmos nomes do script do banco (`schema.sql`). Todas as colunas, tipos e obrigatoriedades estão no Apêndice A.

**Como ler as linhas (notação pé de galinha):** dois traços (‖) significam **exatamente um**; círculo com pé de galinha significa **zero ou muitos**; traço com pé de galinha significa **um ou muitos**. **PK** é chave primária, **FK** é chave estrangeira e **AK** é valor único.

## Relacionamentos

| Tabela de origem | Tabela relacionada      | Cardinalidade | Chave estrangeira                     |
|------------------|-------------------------|---------------|---------------------------------------|
| clientes         | equipamentos            | 1 : 0..N      | `equipamentos.cliente_id`             |
| clientes         | ordens_servico          | 1 : 0..N      | `ordens_servico.cliente_id`           |
| equipamentos     | ordens_servico          | 1 : 0..N      | `ordens_servico.equipamento_id`       |
| ordens_servico   | checklists_acessorios   | 1 : 1         | `checklists_acessorios.ordem_servico_id` (única) |
| ordens_servico   | itens_servico_peca      | 1 : 0..N      | `itens_servico_peca.ordem_servico_id` |
| ordens_servico   | historico_status        | 1 : 1..N      | `historico_status.ordem_servico_id`   |
| ordens_servico   | pagamentos              | 1 : 0..N      | `pagamentos.ordem_servico_id`         |

## Regras de integridade

- Todas as tabelas usam `id` do tipo UUID como chave primária.
- `numero_os` é único: não existem duas OS com o mesmo número.
- O checklist tem chave estrangeira única, o que garante uma ficha por OS.
- Status, tipo de tempo, tipo de máquina, tipo de item e forma de pagamento só aceitam os valores das enumerações (restrições `CHECK`).
- Itens, checklist e histórico são apagados junto com a OS (`CASCADE`); clientes, máquinas e OS com pagamento não podem ser apagados enquanto tiverem vínculos (`RESTRICT`).
- O banco só libera os dados a operadores autenticados. O portal público usa uma consulta própria, que devolve apenas dados não sensíveis.

# Apêndice A — Dicionário de dados {-}

Convenções: chaves primárias `id` do tipo UUID; datas em `TIMESTAMPTZ` (UTC); "Sim" na coluna Obrigatório significa `NOT NULL`.

## clientes {-}

| Coluna        | Tipo         | Obrigatório | Descrição                                               |
|---------------|--------------|-------------|---------------------------------------------------------|
| id            | UUID         | Sim         | Chave primária                                          |
| nome          | VARCHAR(150) | Sim         | Nome completo                                           |
| telefone      | VARCHAR(20)  | Sim         | Telefone com DDD                                        |
| whatsapp      | VARCHAR(20)  | Sim         | Celular com WhatsApp; os 4 últimos dígitos validam o portal |
| cpf_cnpj      | VARCHAR(20)  | Não         | CPF ou CNPJ                                             |
| endereco      | TEXT         | Não         | Endereço                                                |
| criado_em     | TIMESTAMPTZ  | Sim         | Data de cadastro                                        |
| atualizado_em | TIMESTAMPTZ  | Sim         | Data da última alteração                                |

## equipamentos {-}

| Coluna             | Tipo         | Obrigatório | Descrição                                     |
|--------------------|--------------|-------------|-----------------------------------------------|
| id                 | UUID         | Sim         | Chave primária                                |
| cliente_id         | UUID         | Sim         | FK para `clientes`                            |
| tipo_maquina       | VARCHAR(50)  | Sim         | Valor de TipoMaquina                          |
| marca              | VARCHAR(80)  | Sim         | Fabricante                                    |
| modelo             | VARCHAR(80)  | Sim         | Modelo comercial                              |
| numero_serie       | VARCHAR(100) | Não         | Número de série; base do histórico (RF14)     |
| estado_conservacao | TEXT         | Não         | Avarias já existentes na entrada              |
| criado_em          | TIMESTAMPTZ  | Sim         | Data de cadastro                              |

## ordens_servico {-}

| Coluna              | Tipo          | Obrigatório | Descrição                                      |
|---------------------|---------------|-------------|------------------------------------------------|
| id                  | UUID          | Sim         | Chave primária                                 |
| numero_os           | VARCHAR(30)   | Sim         | Número único da OS (ex.: OS-2026-0042)         |
| cliente_id          | UUID          | Sim         | FK para `clientes`                             |
| equipamento_id      | UUID          | Sim         | FK para `equipamentos`                         |
| status              | VARCHAR(30)   | Sim         | Valor de StatusOS (padrão: recebida)           |
| classificacao_tempo | VARCHAR(30)   | Sim         | Rápido ou Complexo, sem valor padrão (RN02)    |
| defeito_relatado    | TEXT          | Sim         | Relato do cliente                              |
| laudo_tecnico       | TEXT          | Não         | Diagnóstico do técnico                         |
| data_entrada        | TIMESTAMPTZ   | Sim         | Data de abertura                               |
| previsao_entrega    | TIMESTAMPTZ   | Não         | Previsão de conclusão                          |
| data_conclusao      | TIMESTAMPTZ   | Não         | Data em que ficou pronta                       |
| valor_servicos      | NUMERIC(10,2) | Sim         | Soma da mão de obra                            |
| valor_pecas         | NUMERIC(10,2) | Sim         | Soma das peças                                 |
| valor_desconto      | NUMERIC(10,2) | Sim         | Desconto                                       |
| valor_total         | NUMERIC(10,2) | Sim         | Serviços + peças − desconto                    |
| atualizado_em       | TIMESTAMPTZ   | Sim         | Data da última alteração                       |

## checklists_acessorios {-}

| Coluna                 | Tipo        | Obrigatório | Descrição                                  |
|------------------------|-------------|-------------|--------------------------------------------|
| id                     | UUID        | Sim         | Chave primária                             |
| ordem_servico_id       | UUID        | Sim         | FK única para `ordens_servico`             |
| pedal_eletrico         | BOOLEAN     | Sim         | Deixou o pedal                             |
| cabo_forca             | BOOLEAN     | Sim         | Deixou o cabo de força                     |
| caixa_bobina           | BOOLEAN     | Sim         | Deixou a caixa de bobina                   |
| quantidade_bobinas     | INT         | Sim         | Bobinas avulsas                            |
| calcador_instalado     | BOOLEAN     | Sim         | Calcador padrão acoplado                   |
| calcadores_adicionais  | TEXT        | Não         | Calcadores extras                          |
| bastidores_bordar      | TEXT        | Não         | Bastidores e medidas                       |
| outros_itens           | TEXT        | Não         | Outros itens deixados                      |
| conferido_entrada_em   | TIMESTAMPTZ | Sim         | Conferência na entrada (RN01)              |
| conferido_devolucao_em | TIMESTAMPTZ | Não         | Conferência na devolução (RN01)            |

## itens_servico_peca {-}

| Coluna           | Tipo          | Obrigatório | Descrição                        |
|------------------|---------------|-------------|----------------------------------|
| id               | UUID          | Sim         | Chave primária                   |
| ordem_servico_id | UUID          | Sim         | FK para `ordens_servico`         |
| tipo             | VARCHAR(20)   | Sim         | Serviço ou peça                  |
| descricao        | VARCHAR(150)  | Sim         | Descrição do item                |
| quantidade       | INT           | Sim         | Quantidade                       |
| valor_unitario   | NUMERIC(10,2) | Sim         | Preço unitário                   |
| subtotal         | NUMERIC(10,2) | Sim         | Quantidade × valor unitário      |

## historico_status {-}

| Coluna           | Tipo         | Obrigatório | Descrição                                   |
|------------------|--------------|-------------|---------------------------------------------|
| id               | UUID         | Sim         | Chave primária                              |
| ordem_servico_id | UUID         | Sim         | FK para `ordens_servico`                    |
| status_anterior  | VARCHAR(30)  | Não         | Status antes da mudança (vazio na abertura) |
| status_novo      | VARCHAR(30)  | Sim         | Status depois da mudança                    |
| observacao       | TEXT         | Não         | Comentário do técnico                       |
| responsavel      | VARCHAR(100) | Sim         | Operador que fez a mudança                  |
| data_mudanca     | TIMESTAMPTZ  | Sim         | Momento da mudança                          |

## pagamentos {-}

| Coluna             | Tipo          | Obrigatório | Descrição                                     |
|--------------------|---------------|-------------|-----------------------------------------------|
| id                 | UUID          | Sim         | Chave primária                                |
| ordem_servico_id   | UUID          | Sim         | FK para `ordens_servico`                      |
| metodo             | VARCHAR(30)   | Sim         | Valor de MetodoPagamento                      |
| status             | VARCHAR(30)   | Sim         | Valor de StatusPagamento (padrão: pendente)   |
| id_gateway_sandbox | VARCHAR(100)  | Não         | Identificador do Mercado Pago (vazio em dinheiro) |
| valor              | NUMERIC(10,2) | Sim         | Valor recebido                                |
| data_pagamento     | TIMESTAMPTZ   | Sim         | Data do registro                              |

# Referências {-}

- BRASIL. Lei nº 8.078, de 11 de setembro de 1990. Código de Defesa do Consumidor.
- OBJECT MANAGEMENT GROUP. *Unified Modeling Language (UML)*, versão 2.5.1, 2017.
- PRESSMAN, Roger S.; MAXIM, Bruce R. *Engenharia de Software: uma abordagem profissional*. 8. ed. Porto Alegre: AMGH, 2016.
- SOMMERVILLE, Ian. *Engenharia de Software*. 10. ed. São Paulo: Pearson, 2018.
