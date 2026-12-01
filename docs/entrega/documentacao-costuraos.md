---
title: "CosturaOS"
subtitle: "Documentação de Engenharia de Software: Visão, Requisitos e Modelagem"
author:
  - "Guilherme Silva Aguiar · João Victor Ferreira da Silva · Lucas Assis da Costa Pereira"
  - "Anderson da Cruz Almeida · Roniere Freire de Oliveira Junior"
date: "Universidade Federal Rural do Semi-Árido (UFERSA) · Engenharia de Software 2026.2 · Versão 4.6 · 01/12/2026"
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
| 4.0    | 29/11/2026 | Consolidação da Unidade III (primeiro merge na main · v1.0.0): catálogo de serviços (CSU12), agenda por capacidade, cadastro por convite com OTP, bancada simplificada, portal na Vercel e seção de implementação. |
| 4.1    | 30/11/2026 | Correção de segurança (v1.0.1): acesso restrito a operadores autorizados no banco, com o convite conferido no cadastro. |
| 4.2    | 30/11/2026 | Versão v1.1.0: cartões padronizados e arraste na bancada, aviso de atualização em formato largo, publicação com hora marcada (ADR-010) e simulador de demonstração (ADR-011). |
| 4.3    | 01/12/2026 | Versão v1.2.0 com painéis sobre a Bancada, orçamento na abertura, agenda para várias jornadas e revisão do atualizador. |
| 4.4    | 01/12/2026 | Versão v1.3.0 com calendário por pedido, cópia da OS, Agenda central e painéis de Serviços e Ajustes separados. |
| 4.5    | 01/12/2026 | Versão v1.4.0 com Agenda encaixada na barra, Pedidos compactos e novos tipos de máquina. |
| 4.6    | 01/12/2026 | Revisão do texto conforme a v1.4.0: pagamento simulado, uso do WhatsApp, registro de acessórios, abertura da OS com orçamento aprovado e regras de revisão de código.|

## Equipe {-}

| Integrante                        | Papel no projeto                                                                   |
|-----------------------------------|------------------------------------------------------------------------------------|
| Guilherme Silva Aguiar            | Back end · Tech Lead e arquiteto (Supabase, RLS, Tauri/Rust, CI/CD e releases)     |
| Lucas Assis da Costa Pereira      | Back end (regras de negócio, camada de dados, pagamentos e garantia)               |
| Roniere Freire de Oliveira Junior | Front end e representante do cliente (login, clientes, máquinas e abertura de OS)  |
| Anderson da Cruz Almeida          | Front end (painel Kanban da bancada, laudo, orçamento e WhatsApp)                  |
| João Victor Ferreira da Silva     | Front end e UI/UX (design system, portal do cliente, entrega e garantia)           |

# Introdução

## Propósito

Este documento descreve o **CosturaOS**, um sistema de ordens de serviço para uma oficina de conserto de máquinas de costura e de bordar. Ele reúne, em um único lugar, a visão do produto, os requisitos levantados com o cliente, os modelos de engenharia e a consolidação da implementação entregue na Unidade III (`v1.0.0`).

## Como o documento está organizado

| Entregável                                 | Onde está  |
|--------------------------------------------|------------|
| Visão e escopo                             | Seção 2    |
| Levantamento de requisitos                 | Seção 3    |
| Casos de uso (diagrama UML e detalhamento) | Seção 4    |
| Diagrama de classes (UML)                  | Seção 5    |
| Diagrama Entidade-Relacionamento           | Seção 6    |
| Implementação e entrega da Unidade III     | Seção 7    |
| Dicionário de dados completo               | Apêndice A |

## Siglas

| Sigla | Significado                                                |
|-------|------------------------------------------------------------|
| OS    | Ordem de Serviço                                           |
| RF    | Requisito Funcional                                        |
| RNF   | Requisito Não Funcional                                    |
| RN    | Regra de Negócio                                           |
| CSU   | Caso de Uso                                                |
| UML   | Unified Modeling Language (Linguagem de Modelagem Unificada) |
| DER   | Diagrama Entidade-Relacionamento                           |
| PK/FK | Chave primária / Chave estrangeira                         |
| RLS   | Row Level Security (Segurança em Nível de Linha no banco)  |
| OTP   | One-Time Password (Código temporário de 6 dígitos)         |
| ADR   | Architecture Decision Record (Registro de Decisão Arquitetural) |
| CDC   | Código de Defesa do Consumidor (Lei nº 8.078/1990)         |

## Ferramentas

| Ferramenta            | Uso                                                               |
|-----------------------|-------------------------------------------------------------------|
| Lucidchart e PlantUML | Diagramas UML (casos de uso e classes) e DER em imagem e texto    |
| Tauri v2 e Rust       | Aplicativo desktop leve do balcão, etiqueta térmica e atualizador |
| React 19, TypeScript e Vite | Interface do aplicativo desktop e do portal web             |
| Supabase              | PostgreSQL gerenciado, autenticação (Auth/SMTP), RLS e Realtime   |
| Vercel                | Publicação contínua do portal web e da agenda online              |
| Trello (Kanban)       | Quadro único de gestão contínua da equipe (limite de 2 por pessoa) |
| GitHub e Actions      | Versionamento, revisão por Pull Request, CI e releases assinadas  |

# Visão e escopo

## Contexto

A oficina pertence ao pai de Roniere, integrante da equipe. Ela conserta máquinas de costura domésticas, industriais, overlocks e máquinas de bordar computadorizadas. Todo o controle é feito em papel: talão de recibo, caderno e etiqueta de fita crepe na máquina.

## O problema

| Problema                          | Impacto no dia a dia                                             | Como o CosturaOS resolve                                  |
|-----------------------------------|------------------------------------------------------------------|-----------------------------------------------------------|
| Acessórios se perdem              | Pedal, cabo, calcador e bastidor somem e geram atrito na devolução | Registro na entrada e conferência obrigatória na devolução |
| Bancada lota sem controle         | A oficina aceita máquinas além do espaço físico                  | Painel de bancada com alerta de limite                    |
| Serviços rápidos e longos misturados | Um ajuste de 40 min espera atrás de um conserto de 4 h        | Triagem obrigatória na abertura (~40 min ou ~4 h)         |
| Interrupções no balcão            | Clientes ligam ou aparecem para perguntar se a máquina está pronta | Portal público de consulta e mensagem de retirada        |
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
| Recibo em papel, sem lista de acessórios             | OS numerada com acessórios registrados e conferidos              |
| Fila única, sem previsão                             | Fila separada em rápido (~40 min) e complexo (~4 h)              |
| Orçamento passado por telefone                       | Orçamento discriminado e registrado na OS                        |
| Cliente liga para saber se ficou pronta              | Cliente consulta no celular com o número da OS                   |
| Garantia combinada de boca                           | Termo de garantia de 90 dias emitido na entrega                  |

## Objetivos

| Objetivo                                                            | Como medir                                       |
|---------------------------------------------------------------------|--------------------------------------------------|
| Abrir 100% das OS no sistema, com registro de acessórios            | Nenhuma OS sem registro de entrada               |
| Reduzir em pelo menos 70% as interrupções no balcão                 | Contagem de ligações e visitas antes e depois    |
| Enviar o orçamento ao cliente com 1 clique (não atingido na v1.4.0) | Envio feito direto da tela da OS                 |
| Separar a fila de bancada por tempo de serviço e alertar a lotação  | Toda OS triada na abertura; alerta no limite     |
| Emitir o termo de garantia de 90 dias em toda entrega com reparo    | Termo gerado para 100% das OS entregues reparadas |

## Escopo

| Dentro do escopo                                              | Fora do escopo                                            |
|---------------------------------------------------------------|-----------------------------------------------------------|
| Aplicativo desktop (Tauri v2) no computador do balcão         | Emissão de nota fiscal (NF-e / NFC-e)                     |
| Login e cadastro de operadores com convite e código OTP       | Controle de estoque e venda de produtos                   |
| Cadastro de clientes e máquinas                               | Pagamentos reais (PIX e cartão são simulados)             |
| Registro de acessórios na entrada e conferência na devolução  | Aplicativo mobile nas lojas (versão futura)               |
| Catálogo de serviços, abertura de OS e triagem de tempo       | API paga do WhatsApp Business                             |
| Painel de bancada (4 colunas visuais) e agenda mapa de calor  | Gestão contábil ou multi-oficina nesta versão (ADR-007)   |
| Laudo técnico e orçamento (mão de obra + peças)               |                                                           |
| Comprovante, aviso e garantia para o WhatsApp                 | Envio do orçamento pelo WhatsApp (previsto)               |
| Portal público e agenda online no navegador do celular        |                                                           |
| Registro de pagamento (dinheiro; PIX e cartão simulados)      | Integração real com o Mercado Pago (prevista)             |
| Termo de garantia de 90 dias, etiqueta térmica e histórico    |                                                           |
| Atualização automática do app desktop assinada com Ed25519    |                                                           |

## Premissas e restrições

- Entrega final da Unidade III consolidada em **29/11/2026** (apresentação em **01/12/2026**), antes do fim das aulas regulares (07/12/2026).
- A oficina usa o sistema no **computador do balcão**, como aplicativo desktop nativo (Tauri v2, em Rust), distribuído com instalador próprio para Windows e atualização automática pelo repositório público `Gil4s/costuraos-releases` (ADR-008). O cliente usa o **portal e a agenda online** em `costuraos-portal.vercel.app`, pelo navegador do celular, sem instalar aplicativo.
- As duas pontas compartilham o domínio em TypeScript e o mesmo banco PostgreSQL centralizado no **Supabase** (plano gratuito), com atualização em tempo real (Realtime) e confirmação de cadastro de operadores por código OTP de 6 dígitos via SMTP customizado.
- Pagamentos com PIX e cartão são **simulados no próprio sistema**, em ambiente de teste, sem comunicação com o Mercado Pago; dinheiro é registrado direto no balcão.
- O WhatsApp é usado por **link `wa.me`** (comprovante de entrada e termo de garantia): o operador revisa e envia, sem custo de API. O aviso de máquina pronta é um texto para copiar.
- Equipe de 5 estudantes com dedicação parcial (8 a 12 horas por semana), trabalhando em fluxo contínuo Kanban no Trello.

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
| RF01 | Autenticação e cadastro       | Operadores e técnicos entram com e-mail e senha; novos operadores criam conta com código de convite da oficina, conferido pelo banco, e confirmação por código OTP de 6 dígitos enviado por e-mail. Só contas autorizadas acessam os dados. | Essencial  |
| RF02 | Cadastro de clientes          | Cadastrar e buscar clientes por telefone/WhatsApp, nome e CPF/CNPJ.                                         | Essencial  |
| RF03 | Cadastro de máquinas          | Cadastrar máquinas do cliente com tipo, marca, modelo e número de série.                                    | Essencial  |
| RF04 | Checklist de acessórios       | Registrar na entrada se a máquina veio com acessórios e quais são, em texto, e conferir cada registro na devolução. | Essencial  |
| RF05 | Abertura de OS                | Gerar número único de OS (ex.: OS-2026-0042) ligando cliente, máquina e defeito relatado, com opção de etiqueta térmica. | Essencial  |
| RF06 | Catálogo e triagem de tempo   | Manter catálogo configurável de serviços (nome, modalidade, duração estimada e preço base) e exigir a escolha de um serviço na abertura da OS, classificando-a em Serviço Rápido (~40 min) ou Serviço Complexo (~4 h). | Essencial  |
| RF07 | Estados da OS                 | Controlar o ciclo Recebida → Em Diagnóstico → Aguardando Aprovação → Em Bancada → Pronta → Entregue, com os desvios Aguardando Peça e Recusada, registrando cada mudança no histórico. | Essencial  |
| RF08 | Bancada e agenda de capacidade | Exibir o painel da bancada (4 colunas operacionais com alerta de capacidade), a agenda mensal em mapa de calor com as 3 próximas entregas, sugerir na abertura o primeiro dia com espaço e manter a agenda online sincronizada em tempo real. | Importante |
| RF09 | Laudo e orçamento             | Registrar o laudo e discriminar mão de obra e peças, com desconto opcional.                                 | Essencial  |
| RF10 | Envio pelo WhatsApp           | Abrir link `wa.me` com mensagem pronta para o comprovante de entrada e o termo de garantia e oferecer o texto do aviso de retirada para copiar. O envio do orçamento não está disponível na v1.4.0. | Importante |
| RF11 | Portal público                | Página responsiva onde o cliente vê status, laudo e previsão da OS (com número da OS e 4 últimos dígitos do celular) e consulta dias livres na agenda online. | Essencial  |
| RF12 | Pagamento                     | Registrar pagamento em dinheiro, PIX ou cartão; PIX e cartão são simulados no próprio sistema. A integração com o Mercado Pago não foi implementada. | Desejável  |
| RF13 | Termo de garantia             | Emitir comprovante de entrega e termo de garantia de 90 dias (CDC, art. 26, II).                            | Importante |
| RF14 | Histórico por número de série | Consultar as manutenções e peças trocadas de uma máquina pelo número de série.                              | Importante |

## Requisitos não funcionais

| ID    | Categoria         | Requisito                                                                                         | Como verificar                                            |
|-------|-------------------|---------------------------------------------------------------------------------------------------|-----------------------------------------------------------|
| RNF01 | Desempenho        | O aplicativo desktop (Tauri v2) usa menos de 50 MB de memória RAM.                                | Gerenciador de Tarefas com o aplicativo em uso            |
| RNF02 | Tempo de resposta | A consulta no portal público responde em menos de 800 ms em rede 4G.                              | Ferramentas do navegador com perfil de rede 4G            |
| RNF03 | Usabilidade       | O portal adapta-se de celulares (360 px) a monitores Full HD (1920 px); o app desktop opera em janela fixa sem rolagem externa, com mínimo de 1080×680 px. | Teste em 360, 768, 1080×680, 1366 e 1920 px               |
| RNF04 | Segurança         | O portal exige OS + 4 dígitos, limita a 5 tentativas a cada 15 min por IP com mensagem genérica; o convite de cadastro usa hash SHA-256 e limite de tentativas; todas as tabelas têm RLS e exigem operador autorizado. | Tentativas inválidas seguidas e acesso sem login ao banco |
| RNF05 | Persistência      | Dados guardados em PostgreSQL na nuvem (Supabase), com backup gerenciado e sincronização Realtime. | Painel do Supabase                                        |
| RNF06 | Manutenibilidade  | Código em TypeScript no modo estrito, validado por lint, formatação e testes automatizados em CI. | `strict: true`, `oxlint`, Vitest, Cargo e CI verde        |

## Regras de negócio

| ID   | Regra                          | Descrição                                                                                                     |
|------|--------------------------------|---------------------------------------------------------------------------------------------------------------|
| RN01 | Checklist obrigatório          | A OS só passa para Em Diagnóstico com o checklist confirmado. Na entrega, os itens são conferidos de novo com o cliente. |
| RN02 | Triagem pelo catálogo          | Toda OS escolhe na abertura um serviço ativo do catálogo (Rápido ~40 min ou Complexo ~4 h), herdando categoria e duração ajustável; serviço já usado não pode ser apagado, só desativado. |
| RN03 | Aprovação do orçamento         | A OS só vai para Em Bancada depois que o cliente aprova o orçamento, pelo WhatsApp ou no balcão.              |
| RN04 | Aguardando peça                | Se faltar peça no estoque, a OS fica em Aguardando Peça e o relógio de prazo para.                            |
| RN05 | Capacidade da bancada          | Controlada em duas medidas configuráveis: minutos/dia na agenda (ex.: 480 min) e máquinas simultâneas na oficina (ex.: 8). Ao atingir o limite, exibe alerta sem bloquear o balcão. |
| RN06 | Garantia de 90 dias            | Todo serviço concluído e pago tem garantia de 90 dias a partir da retirada, cobrindo a mão de obra e as peças trocadas. OS recusada não gera garantia. |
| RN07 | Consulta pública protegida     | A consulta exige o número da OS e os 4 últimos dígitos do celular cadastrado.                                 |
| RN08 | Formas de pagamento            | O pagamento pode ser em dinheiro no balcão ou por PIX/cartão em modo de simulação.                            |

## Rastreabilidade

A tabela liga cada requisito funcional ao caso de uso que o atende e às regras de negócio envolvidas.

| Requisito | Caso de uso                                    | Regras     |
|-----------|------------------------------------------------|------------|
| RF01      | Pré-condição de todos os casos de uso do técnico | —        |
| RF02      | CSU01                                          | —          |
| RF03      | CSU02                                          | —          |
| RF04      | CSU03, CSU11                                   | RN01       |
| RF05      | CSU04                                          | —          |
| RF06      | CSU04, CSU12                                   | RN02       |
| RF07      | CSU05                                          | RN03, RN04 |
| RF08      | CSU05, CSU12                                   | RN05       |
| RF09      | CSU06                                          | RN03       |
| RF10      | CSU07                                          | —          |
| RF11      | CSU08                                          | RN07       |
| RF12      | CSU09                                          | RN08       |
| RF13      | CSU10                                          | RN06       |
| RF14      | CSU02                                          | —          |

# Casos de uso

## Atores

| Ator                          | Tipo            | Descrição                                                                                   |
|-------------------------------|-----------------|---------------------------------------------------------------------------------------------|
| Atendente / Técnico           | Principal       | Opera o sistema na oficina: atende, abre OS, conserta, orça e entrega.                      |
| Cliente Final                 | Principal       | Consulta a OS no portal e recebe mensagens pelo WhatsApp.                                   |
| Gateway de pagamento (previsto) | Sistema externo | Integração prevista com o Mercado Pago. Na v1.4.0 o próprio sistema simula as cobranças.   |

## Diagrama de casos de uso

![Figura 1 — Diagrama de casos de uso do CosturaOS](img/01-casos-de-uso.png){width=100%}

**Como ler o diagrama:**

- **«include»:** o caso de uso base **sempre** executa o incluído. Abrir uma OS (CSU04) sempre passa por cliente (CSU01), máquina (CSU02) e checklist (CSU03).
- **«extend»:** comportamento **opcional ou condicional**, que aponta para o caso base. O envio pelo WhatsApp (CSU07) estende o orçamento (CSU06). O pagamento (CSU09) e a garantia (CSU10) estendem a entrega (CSU11) só quando a OS foi reparada.
- **Evolução na Unidade III:** a figura preserva os 11 casos de uso centrais homologados na Unidade II; na implementação foi incorporado o **CSU12 — Configurar Serviços e Capacidade da Bancada** (ADR-006), consumido por CSU04 e CSU05.
- **Situação na v1.4.0:** o CSU07 não está acessível na interface, e o ator de pagamento representado na figura é simulado pelo próprio sistema.

## Lista de casos de uso

| Código | Caso de uso                                 | Ator principal      | Requisitos  |
|--------|---------------------------------------------|---------------------|-------------|
| CSU01  | Cadastrar / Buscar Cliente                  | Atendente / Técnico | RF02        |
| CSU02  | Cadastrar Máquina                           | Atendente / Técnico | RF03, RF14  |
| CSU03  | Registrar Checklist de Acessórios           | Atendente / Técnico | RF04        |
| CSU04  | Abrir OS e Triar Tempo                      | Atendente / Técnico | RF05, RF06  |
| CSU05  | Gerenciar Fila de Bancada                   | Atendente / Técnico | RF07, RF08  |
| CSU06  | Emitir Laudo e Orçamento                    | Atendente / Técnico | RF09        |
| CSU07  | Enviar Orçamento pelo WhatsApp              | Atendente / Técnico | RF10        |
| CSU08  | Consultar Status da OS (Portal)             | Cliente Final       | RF11        |
| CSU09  | Registrar Pagamento                         | Atendente / Técnico | RF12        |
| CSU10  | Emitir Termo de Garantia 90 dias            | Atendente / Técnico | RF13        |
| CSU11  | Registrar Entrega e Conferir Devolução      | Atendente / Técnico | RF04, RF13  |
| CSU12  | Configurar Serviços e Capacidade da Bancada | Atendente / Técnico | RF06, RF08  |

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

**DESCRIÇÃO:** O atendente informa, junto com o cliente, se a máquina veio com acessórios e descreve quais são. O registro serve de referência na devolução (CSU11).

**TRIGGER:** O atendente chega à etapa de acessórios na abertura da OS.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: A OS está sendo aberta (CSU04), com cliente e máquina definidos.

**PÓS-CONDIÇÕES:**

- POS-1: O registro de entrada fica gravado com data e hora.

**FLUXO PRINCIPAL:**

1. O sistema mostra a etapa de acessórios (ED1).
2. O atendente marca que a máquina veio com acessórios (A1).
3. O atendente descreve os acessórios.
4. O sistema grava o registro com data e hora ao abrir a OS.

**FLUXO ALTERNATIVO:**

*A1) Máquina sem acessórios*

1. O atendente deixa a opção desmarcada.
2. Retorne ao passo 4.

**FLUXO DE EXCEÇÃO:**

—

**REGRAS DE NEGÓCIO:**

- RN01) A OS só passa para Em Diagnóstico com o checklist confirmado. Na entrega, os itens são conferidos de novo com o cliente.

**ESTRUTURA DE DADOS:**

*ED1) Acessórios*

- Máquina veio com acessórios (sim/não)
- Descrição dos acessórios (texto)
- O banco mantém os campos por item (pedal, cabo, bobinas, calcadores e bastidores) usados em registros anteriores

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** A cada OS aberta.\
**OUTRAS INFORMAÇÕES:** Incluído por CSU04 e conferido de novo em CSU11. Requisito: RF04.

### CSU04 — Abrir OS e Triar Tempo

**ID:** CSU04 · **NOME:** Abrir OS e Triar Tempo\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026 (atualizado em 29/11/2026)\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** No modal sobreposto "Abrir Serviço" do aplicativo desktop, o atendente registra a entrada da máquina: cliente, máquina, defeito relatado, acessórios e o serviço do catálogo (que define a triagem Rápido ~40 min ou Complexo ~4 h e a duração prevista). O sistema sugere o primeiro dia livre na agenda e gera o número único da OS.

**TRIGGER:** O cliente entrega uma máquina para conserto no balcão (acionado da Bancada, Agenda, Clientes ou Máquinas).

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: Existe ao menos um serviço ativo no catálogo (CSU12).

**PÓS-CONDIÇÕES:**

- POS-1: A OS está criada com número único, serviço vinculado, duração prevista, orçamento aprovado e status Em Bancada.
- POS-2: O histórico da OS começa com o registro da abertura com orçamento aprovado.
- POS-3: A OS entra na bancada e na agenda mensal da oficina.

**FLUXO PRINCIPAL:**

1. Executar CSU01.
2. Executar CSU02.
3. O atendente descreve o defeito relatado pelo cliente.
4. Executar CSU03.
5. O atendente escolhe um serviço ativo do catálogo (RN02) (E1); a OS herda a modalidade e a duração estimada (ajustável).
6. O sistema sugere o primeiro dia de funcionamento com espaço na agenda (`sugerir_dia_bancada`) e alerta se o dia ou o espaço físico atingirem o limite (RN05).
7. O atendente confirma que o cliente aprovou o orçamento (RN03) (E2).
8. O sistema gera o número da OS e grava tudo com status Em Bancada (ED1).
9. O sistema oferece a impressão de etiqueta térmica (58 mm / 80 mm) e o envio do comprovante de entrada pelo WhatsApp.

**FLUXO ALTERNATIVO:**

—

**FLUXO DE EXCEÇÃO:**

*E1) Serviço ou triagem não informados*

1. O sistema não grava a OS e pede a escolha de um serviço ativo.
2. Retorne ao passo 5.

*E2) Orçamento não aprovado*

1. O sistema não abre a OS.
2. Retorne ao passo 7.

**REGRAS DE NEGÓCIO:**

- RN01) A OS só passa para Em Diagnóstico com o checklist confirmado.
- RN02) Toda OS escolhe um serviço ativo do catálogo na abertura, herdando categoria (Rápido ~40 min ou Complexo ~4 h) e duração ajustável.
- RN03) A OS só vai para Em Bancada depois que o cliente aprova o orçamento.
- RN05) O alerta de capacidade orienta o balcão sem bloquear a abertura.

**ESTRUTURA DE DADOS:**

*ED1) Dados da OS*

- Número da OS (ex.: OS-2026-0042)
- Cliente e máquina
- Serviço do catálogo, classificação de tempo e duração prevista (min)
- Defeito relatado
- Data de entrada
- Previsão de entrega

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Sempre que uma máquina chega à oficina.\
**OUTRAS INFORMAÇÕES:** Inclui CSU01, CSU02 e CSU03; usa o catálogo e a capacidade de CSU12. Requisitos: RF05, RF06, RF08.

### CSU05 — Gerenciar Fila de Bancada

**ID:** CSU05 · **NOME:** Gerenciar Fila de Bancada\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026 (atualizado em 29/11/2026)\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O atendente acompanha as OS no painel da bancada (organizado em 4 colunas operacionais que agrupam os 8 estados internos) e na agenda mensal em mapa de calor com as 3 próximas entregas. Cada mudança fica no histórico e aparece em tempo real no portal.

**TRIGGER:** O atendente abre o painel da bancada ou a agenda mensal.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).
- PRE-2: Existe ao menos uma OS aberta.

**PÓS-CONDIÇÕES:**

- POS-1: O status da OS está atualizado.
- POS-2: A mudança está registrada no histórico, com data e responsável, e sincronizada em tempo real (`supabase_realtime`).

**FLUXO PRINCIPAL:**

1. O atendente abre a Bancada (4 colunas: Entrada e Orçamento, Em Conserto, Aguardando Peça e Pronta) ou a Agenda mensal (mapa de calor + 3 próximas entregas).
2. O sistema mostra as OS, a lotação física da oficina e a ocupação diária em minutos (A1).
3. O atendente move a OS para o próximo status permitido, pelo botão do cartão ou arrastando o cartão até a coluna de destino (A2) (E1); ao acionar "Fazer orçamento" em uma OS Recebida, o sistema inicia Em Diagnóstico em 1 clique após validar o checklist.
4. O sistema registra a mudança no histórico (ED1).

**FLUXO ALTERNATIVO:**

*A1) Bancada lotada*

1. Ao atingir o limite de máquinas ou de minutos no dia, o sistema exibe um alerta para priorizar as OS quase prontas (RN05).

*A2) Falta de peça*

1. O atendente move a OS para Aguardando Peça, e o relógio de prazo para (RN04).
2. Quando a peça chega, a OS volta para Em Bancada.

**FLUXO DE EXCEÇÃO:**

*E1) Mudança de status não permitida*

1. O sistema recusa a mudança e mantém o status atual (ex.: ir para Em Bancada sem orçamento aprovado, RN03, ou avançar sem checklist, RN01).

**REGRAS DE NEGÓCIO:**

- RN01) A OS só passa para Em Diagnóstico com o checklist confirmado.
- RN03) A OS só vai para Em Bancada depois que o cliente aprova o orçamento.
- RN04) Se faltar peça, a OS fica em Aguardando Peça e o relógio de prazo para.
- RN05) Ao atingir o limite da bancada (minutos/dia ou máquinas simultâneas), o painel mostra um alerta.

**ESTRUTURA DE DADOS:**

*ED1) Registro de histórico*

- Status anterior
- Status novo
- Data da mudança
- Responsável
- Observação

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Várias vezes ao dia, a cada mudança de etapa de uma OS.\
**OUTRAS INFORMAÇÕES:** Ciclo interno de 8 estados: Recebida → Em Diagnóstico → Aguardando Aprovação → Em Bancada → Pronta → Entregue, com os desvios Aguardando Peça e Recusada. As OS Entregues e Recusadas ficam acessíveis pelo modal Finalizadas. Requisitos: RF07, RF08.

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
**OUTRAS INFORMAÇÕES:** Aplica-se às ordens que aguardam diagnóstico ou orçamento; a abertura pela v1.4.0 já exige o orçamento aprovado (CSU04). Ponto de extensão previsto: envio do orçamento pelo WhatsApp (CSU07). Requisito: RF09.

### CSU07 — Enviar Orçamento pelo WhatsApp

**ID:** CSU07 · **NOME:** Enviar Orçamento pelo WhatsApp\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 03/11/2026\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** Cliente Final (recebe a mensagem)

**SITUAÇÃO NA v1.4.0:** Caso de uso previsto. A tela de Pedidos não oferece o botão de envio; o fluxo abaixo descreve o comportamento especificado.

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

**DESCRIÇÃO:** O cliente que deixou a máquina consulta, numa página web responsiva (`costuraos-portal.vercel.app`), em que etapa está o conserto, o laudo e a previsão de entrega, sem ligar para a oficina. O portal também exibe a agenda online de disponibilidade de dias da bancada (sem expor dados pessoais) e oferece acesso autenticado ao operário para acompanhar a fila em tempo real.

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
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** Gateway de pagamento (previsto), só PIX e cartão

**DESCRIÇÃO:** O atendente registra a quitação da OS em dinheiro, PIX ou cartão. PIX e cartão são simulados pelo próprio sistema, sem comunicação com um gateway externo.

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

1. O sistema gera uma cobrança simulada.
2. O atendente simula a confirmação ou a recusa (E1).

**FLUXO DE EXCEÇÃO:**

*E1) Pagamento recusado*

1. O sistema registra a tentativa como recusada.
2. O atendente escolhe outra forma; retorne ao passo 1.

**REGRAS DE NEGÓCIO:**

- RN08) O pagamento pode ser em dinheiro no balcão ou por PIX/cartão em modo de simulação.

**ESTRUTURA DE DADOS:**

*ED1) Pagamento*

- Método (PIX, cartão de crédito, cartão de débito, dinheiro)
- Status (pendente, aprovado, recusado, reembolsado)
- Valor
- ID da transação simulada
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

- Os acessórios registrados na entrada (CSU03)
- Data e hora da conferência na devolução

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Uma vez por OS, na retirada.\
**OUTRAS INFORMAÇÕES:** Pagamento (CSU09) e garantia (CSU10) estendem este caso de uso. Requisitos: RF04, RF13.

### CSU12 — Configurar Serviços e Capacidade da Bancada

**ID:** CSU12 · **NOME:** Configurar Serviços e Capacidade da Bancada\
**CRIADO POR:** Equipe CosturaOS · **DATA DE CRIAÇÃO:** 21/11/2026 (atualizado em 29/11/2026)\
**ATOR PRINCIPAL:** Atendente / Técnico · **ATOR SECUNDÁRIO:** ---

**DESCRIÇÃO:** O operador mantém o catálogo na aba Serviços. A capacidade da bancada e a gestão do convite de cadastro ficam em Ajustes.

**TRIGGER:** O operador precisa cadastrar ou ajustar serviços, alterar limites da bancada ou atualizar o código de convite da oficina.

**PRÉ-CONDIÇÕES:**

- PRE-1: O atendente está autenticado no aplicativo desktop do balcão (RF01).

**PÓS-CONDIÇÕES:**

- POS-1: O catálogo e a capacidade estão atualizados no banco de dados.
- POS-2: As OS já abertas preservam a duração prevista registrada na abertura; novas OS passam a usar os valores atualizados.

**FLUXO PRINCIPAL:**

1. O operador abre a tela Ajustes (Serviços e Capacidade).
2. O operador cadastra ou edita um serviço com nome, modalidade (Rápido ~40 min ou Complexo ~4 h), duração estimada e preço base (ED1) (A1).
3. O operador ajusta a capacidade diária em minutos, o limite de máquinas simultâneas, os dias de funcionamento e o fuso horário (ED2).
4. O sistema valida e salva os dados, aplicando-os nas próximas aberturas de OS (CSU04) e na agenda (CSU05).

**FLUXO ALTERNATIVO:**

*A1) Serviço já usado em OS*

1. Um serviço referenciado por OS não pode ser excluído; o operador o desativa (`ativo = false`), impedindo seu uso em novas OS sem perder o histórico (RN02).

**FLUXO DE EXCEÇÃO:**

*E1) Duração ou capacidade inválida*

1. O sistema recusa valores menores ou iguais a zero e mantém o registro anterior.

**REGRAS DE NEGÓCIO:**

- RN02) Serviço inativo não pode ser usado em OS nova; serviço já usado não pode ser apagado, apenas desativado.
- RN05) A capacidade da bancada é configurável em minutos/dia e em máquinas simultâneas.

**ESTRUTURA DE DADOS:**

*ED1) Serviço do catálogo*

- Nome único
- Modalidade (Rápido ~40 min ou Complexo ~4 h)
- Duração estimada (minutos)
- Preço base sugerido
- Status ativo/inativo

*ED2) Capacidade da oficina*

- Capacidade diária (minutos)
- Limite de máquinas simultâneas
- Dias de funcionamento (1 = segunda ... 7 = domingo)
- Fuso horário (padrão: America/Fortaleza)

**PRIORIDADE:** Alta\
**FREQUÊNCIA DE USO:** Na implantação da oficina e sempre que tabela de serviços, preços ou expediente mudarem.\
**OUTRAS INFORMAÇÕES:** Introduzido na Unidade III (ADR-006); alimenta CSU04 e CSU05. Requisitos: RF06, RF08.

# Diagrama de classes

## Diagrama

![Figura 2 — Diagrama de classes de domínio do CosturaOS](img/02-diagrama-classes.png){width=100%}

O diagrama mostra os atributos e operações principais das sete classes centrais da Unidade II. Na Unidade III, o domínio incorporou `Servico` e `ConfiguracaoOficina` (ADR-006) para o catálogo configurável e a capacidade da bancada. A lista completa de campos está no dicionário de dados (Apêndice A).

## Classes

| Classe              | Responsabilidade                                                         |
|---------------------|--------------------------------------------------------------------------|
| OrdemServico        | Centro do sistema: guarda status, serviço, triagem, duração prevista, defeito, laudo e valores; muda de estado e calcula o total. |
| Cliente             | Dono da máquina; é encontrado pelo telefone.                             |
| Equipamento         | Máquina do cliente; guarda o número de série e o histórico de OS.        |
| ChecklistAcessorios | Lista de acessórios conferida na entrada e na devolução.                 |
| ItemServicoPeca     | Linha do orçamento: um serviço ou uma peça, com quantidade e valor.      |
| HistoricoStatus     | Registro de cada mudança de status (auditoria).                          |
| Pagamento           | Recebimento da OS em dinheiro, PIX ou cartão.                            |
| Servico             | Item do catálogo da oficina: nome, modalidade, duração estimada e preço base (ADR-006). |
| ConfiguracaoOficina | Parâmetros operacionais da oficina: capacidade diária, limite de máquinas, expediente e fuso (ADR-006). |

## Relacionamentos

| Relação                                   | Multiplicidade | Leitura                                                      |
|-------------------------------------------|----------------|--------------------------------------------------------------|
| Cliente — Equipamento                     | 1 para 0..*    | Um cliente possui zero ou mais máquinas.                     |
| Cliente — OrdemServico                    | 1 para 0..*    | Um cliente solicita zero ou mais OS.                         |
| Equipamento — OrdemServico                | 1 para 0..*    | Uma máquina é objeto de zero ou mais OS.                     |
| Servico — OrdemServico                    | 1 para 0..*    | Um serviço do catálogo classifica zero ou mais OS.           |
| Servico — ItemServicoPeca                 | 0..1 para 0..* | Um item de orçamento pode referenciar um serviço do catálogo. |
| OrdemServico ◆ ChecklistAcessorios        | 1 para 1       | Composição: o checklist não existe sem a OS.                 |
| OrdemServico ◆ ItemServicoPeca            | 1 para 0..*    | Composição: a OS nasce sem itens; eles entram no diagnóstico. |
| OrdemServico — HistoricoStatus            | 1 para 1..*    | A OS registra pelo menos a mudança inicial (Recebida).       |
| OrdemServico — Pagamento                  | 1 para 0..*    | Uma OS pode ter zero ou mais pagamentos.                     |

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

A figura mostra as chaves e as colunas principais das sete tabelas centrais do script do banco (`schema.sql`). Na Unidade III, seis migrações acrescentaram o catálogo (`servicos`), a capacidade (`configuracao_oficina`) e as tabelas de segurança e cadastro (`portal_tentativas_consulta`, `perfis_operadores`, `convites_cadastro` e `convite_tentativas`). Uma sétima migração restringiu o acesso a operadores autorizados. Todas as colunas, tipos e obrigatoriedades estão no Apêndice A.

**Como ler as linhas (notação pé de galinha):** dois traços (‖) significam **exatamente um**; círculo com pé de galinha significa **zero ou muitos**; traço com pé de galinha significa **um ou muitos**. **PK** é chave primária, **FK** é chave estrangeira e **AK** é valor único.

## Relacionamentos

| Tabela de origem | Tabela relacionada      | Cardinalidade | Chave estrangeira                                |
|------------------|-------------------------|---------------|--------------------------------------------------|
| clientes         | equipamentos            | 1 : 0..N      | `equipamentos.cliente_id`                        |
| clientes         | ordens_servico          | 1 : 0..N      | `ordens_servico.cliente_id`                      |
| equipamentos     | ordens_servico          | 1 : 0..N      | `ordens_servico.equipamento_id`                  |
| servicos         | ordens_servico          | 1 : 0..N      | `ordens_servico.servico_id`                      |
| servicos         | itens_servico_peca      | 0..1 : 0..N   | `itens_servico_peca.servico_id`                  |
| ordens_servico   | checklists_acessorios   | 1 : 1         | `checklists_acessorios.ordem_servico_id` (única) |
| ordens_servico   | itens_servico_peca      | 1 : 0..N      | `itens_servico_peca.ordem_servico_id`            |
| ordens_servico   | historico_status        | 1 : 1..N      | `historico_status.ordem_servico_id`              |
| ordens_servico   | pagamentos              | 1 : 0..N      | `pagamentos.ordem_servico_id`                    |

## Regras de integridade

- As tabelas de negócio usam `id` do tipo UUID como chave primária (`configuracao_oficina` usa linha única `id = 1`; tabelas auxiliares de tentativas usam `BIGSERIAL`).
- `numero_os` é único: não existem duas OS com o mesmo número.
- O checklist tem chave estrangeira única, o que garante uma ficha por OS.
- Status, tipo de tempo, tipo de máquina, tipo de item e forma de pagamento só aceitam os valores das enumerações (restrições `CHECK`).
- Um gatilho (`preencher_triagem_pelo_servico`) sincroniza `classificacao_tempo` e a duração padrão a partir de `servicos`, impedindo vínculo com serviços inativos.
- Itens, checklist e histórico são apagados junto com a OS (`CASCADE`); clientes, máquinas, serviços usados e OS com pagamento não podem ser apagados enquanto tiverem vínculos (`RESTRICT`).
- Todas as tabelas operam com Row Level Security (RLS) restrito a operadores autorizados: estar autenticado não basta, e a autorização é decidida pelo banco a partir do convite. O portal público e a verificação de convites acessam apenas funções `SECURITY DEFINER` controladas, com limite de 5 tentativas inválidas por IP a cada 15 minutos e sem expor dados pessoais.
- A tabela `ordens_servico` participa da publicação `supabase_realtime`, atualizando automaticamente a bancada e a agenda em tempo real.

# Implementação e entrega da Unidade III

## Arquitetura entregue

O sistema foi implementado em um monorepo TypeScript com **Clean Architecture simplificada**, separando domínio, regras de aplicação, adaptadores de infraestrutura e interface:

| Camada / Módulo | Localização no repositório | Responsabilidade |
|---|---|---|
| Domínio compartilhado | `packages/shared/` | Entidades puras, enumerações, tipos e contratos usados pelo desktop e pelo portal. |
| Casos de uso (Application) | `apps/desktop/src/application/` | Transições válidas da OS, cálculo de orçamento com centavos exatos, formatação de mensagens `wa.me` e geração de número de OS. |
| Infraestrutura | `apps/desktop/src/infrastructure/` e `apps/desktop/src-tauri/` | Gateways Supabase, assinatura Realtime, comandos nativos Rust (etiqueta térmica 58/80 mm) e atualizador assinado (Ed25519). |
| Interface Desktop | `apps/desktop/src/features/` | Aplicativo de balcão Tauri v2 + React 19 + Tailwind CSS 4 + shadcn/ui. |
| Portal Web e Agenda Online | `apps/portal/` | Aplicação mobile-first publicada em `costuraos-portal.vercel.app` (Vercel). |
| Banco de dados | `supabase/migrations/` e `supabase/seed/` | 11 migrações incrementais no Supabase (`costuraos`), RLS, gatilhos, RPCs e dados de demonstração. |

## Aplicativo desktop (v1.4.0) e portal web

- **Operação de balcão no Windows (Tauri v2):** janela desktop própria sem piscar na abertura, trava de viewport sem rolagem externa (mínimo `1080×680 px`), Agenda redonda encaixada na barra da janela e painéis de Clientes, Máquinas, Pedidos, Histórico, Agenda, Serviços e Ajustes sobre a Bancada.
- **Bancada simplificada em 4 colunas:** agrupa visualmente os 8 estados internos em *Entrada e Orçamento*, *Em Conserto*, *Aguardando Peça* e *Pronta*, sem rolagem horizontal, com rolagem vertical independente por coluna, consulta dos pedidos em qualquer etapa e registro da entrega no painel Pedidos.
- **Cartões e arraste:** todos os cartões têm o mesmo tamanho e são pintados pela situação do serviço. Ao arrastar, um rastro liga o ponto de origem ao ponteiro, as colunas permitidas ficam destacadas e o aviso explica onde soltar ou por que não é possível.
- **Simulador (temporário):** botão na barra da janela que, depois de confirmar, apaga o movimento da oficina e monta um cenário com ordens em todas as etapas (ADR-011).
- **Modal sobreposto Abrir Serviço:** acionado por botão principal na Bancada e atalhos em Clientes, Máquinas e Agenda, mantendo triagem pelo catálogo, sugestão de prazo pela duração do catálogo, descrição opcional dos acessórios, aprovação do orçamento antes de enviar, etiqueta térmica (58 mm / 80 mm) e comprovante no WhatsApp, sem siglas técnicas na interface.
- **Financeiro por pedido:** Bancada, Pedidos e Histórico mostram o valor do serviço. O detalhe mostra o calendário do mês da entrada, dia da semana, serviço, valor, cliente e situação. A descrição longa rola dentro do próprio campo. Itens, pagamentos e movimentações ficam em seções expansíveis. Os cartões mostram mês e dia e permitem copiar o número da OS. O Histórico começa em finalizados.
- **Agenda em Calendário Mapa de Calor e 3 Próximas Entregas:** consulta mensal via `ocupacao_bancada`, intensidade visual progressiva até vermelho conforme a lotação do dia, modal com as demandas do dia e painel lateral ao vivo com as 3 entregas mais próximas a partir de hoje.
- **Distribuição e atualização automática:** instalador NSIS personalizado em português, notas de versão integradas (`docs/release/NOVIDADES.md`), publicação automatizada no repositório público `Gil4s/costuraos-releases` e verificação de assinatura criptográfica Ed25519 em cada atualização. O cartão exibe as novidades à esquerda e as versões anteriores à direita. O cabeçalho e o botão Entendi permanecem visíveis no aviso pós-atualização.
- **Cadastros e ajustes:** o formulário de Máquinas oferece 14 tipos. As subjanelas de cadastro ganharam sombra e contorno, e Ajustes abre em um painel compacto.
- **Portal do Cliente e Agenda Online (`costuraos-portal.vercel.app`):** interface mobile-first com 3 abas (*Acompanhar OS*, *Agenda Online* pública + fila Realtime para operários autenticados e *Conta* com cadastro protegido por convite e confirmação via código OTP de 6 dígitos por SMTP customizado).

O botão de atualizações fica verde quando o aplicativo está em dia e azul ao detectar uma nova versão. O aviso oferece baixar ou adiar. Ao mover um pedido para Pronta, a Bancada oferece uma mensagem de retirada para copiar.

## Principais decisões arquiteturais (ADRs)

| ADR | Decisão registrada |
|---|---|
| ADR-001 | React, Vite e TypeScript em modo estrito (`strict: true`) para desktop e portal. |
| ADR-002 | Supabase (PostgreSQL, Auth, RLS e Realtime) como backend centralizado. |
| ADR-003 | Tauri v2 (Rust) para executável leve no balcão (< 50 MB RAM) e acesso à impressão térmica. |
| ADR-004 | WhatsApp via link universal `wa.me`, com custo zero e revisão pelo operador. |
| ADR-005 | Pagamentos em modo de teste. Na v1.4.0, PIX e cartão são simulados no sistema; a integração com o Mercado Pago ficou prevista. |
| ADR-006 | Catálogo configurável de serviços (`servicos`) e capacidade da bancada (`configuracao_oficina`). |
| ADR-007 | Uma oficina por banco no MVP, com arquitetura preparada para evolução multi-oficina. |
| ADR-008 | Publicação de releases assinadas no repositório público `Gil4s/costuraos-releases`. |
| ADR-009 | Autorização de operadores no banco: estar autenticado não basta. |
| ADR-010 | Publicação com hora marcada: a versão é gerada como rascunho e publicada no horário. |
| ADR-011 | Simulador temporário que monta o cenário de demonstração, com trava no banco. |

## Processo Kanban, qualidade e verificação

- **Gestão contínua (Kanban):** a equipe adotou fluxo contínuo em quadro único no Trello (`CosturaOS`), com limite de 2 cards em andamento por integrante, miniquadros internos de Back end e Front end e entregas incrementais (`v0.1.0` a `v0.6.0` na `develop`, culminando na `v1.0.0` na `main`).
- **Git Flow e revisão:** branches protegidas (`main` e `develop`), uma branch pessoal por integrante (`dev/<nome>`), Conventional Commits validados por hook local e CI, merge exclusivamente por *merge commit* e proteção que pede uma aprovação e as verificações do CI. O administrador pode mesclar sem a aprovação, o que ocorreu em Pull Requests das versões finais.
- **Qualidade automatizada:** pipeline GitHub Actions com 3 jobs obrigatórios (`commits`, `web` e `rust`), executando `tsc -b`, `oxlint`, Prettier, suítes de testes automatizados Web (Vitest), `cargo fmt`, `cargo clippy` com `-D warnings` e 7 testes unitários em Rust (`cargo test`).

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
| tipo_maquina       | VARCHAR(50)  | Sim         | Um dos 14 tipos de máquina aceitos                          |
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
| status              | VARCHAR(30)   | Sim         | Valor de StatusOS (padrão: recebida)                 |
| servico_id          | UUID          | Sim         | FK para `servicos` (`ON DELETE RESTRICT`, RN02)      |
| classificacao_tempo | VARCHAR(30)   | Sim         | Rápido ou Complexo, copiada do serviço por gatilho   |
| duracao_prevista_min | INT          | Sim         | Minutos previstos de bancada (soma na agenda, RF08)  |
| defeito_relatado    | TEXT          | Sim         | Relato do cliente                                    |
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
| tipo             | VARCHAR(20)   | Sim         | Serviço ou peça                                     |
| servico_id       | UUID          | Não         | FK para `servicos` (quando vem do catálogo)         |
| descricao        | VARCHAR(150)  | Sim         | Descrição do item                                   |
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
| id_gateway_sandbox | VARCHAR(100)  | Não         | Identificador da cobrança simulada (vazio em dinheiro) |
| valor              | NUMERIC(10,2) | Sim         | Valor recebido                                |
| data_pagamento     | TIMESTAMPTZ   | Sim         | Data do registro                              |

## servicos {-}

| Coluna              | Tipo          | Obrigatório | Descrição                                          |
|---------------------|---------------|-------------|----------------------------------------------------|
| id                  | UUID          | Sim         | Chave primária                                     |
| nome                | VARCHAR(100)  | Sim         | Nome único do serviço (ex.: Troca de motor)        |
| classificacao_tempo | VARCHAR(30)   | Sim         | Modalidade de triagem: rápido ou complexo          |
| duracao_minutos     | INT           | Sim         | Duração estimada de bancada (> 0)                  |
| preco_base          | NUMERIC(10,2) | Sim         | Preço sugerido para o orçamento                    |
| ativo               | BOOLEAN       | Sim         | Serviço inativo não entra em OS nova               |
| criado_em           | TIMESTAMPTZ   | Sim         | Data de cadastro                                   |

## configuracao_oficina {-}

| Coluna                      | Tipo        | Obrigatório | Descrição                                         |
|-----------------------------|-------------|-------------|---------------------------------------------------|
| id                          | SMALLINT    | Sim         | Chave primária, linha única (`id = 1`)            |
| capacidade_diaria_min       | INT         | Sim         | Minutos de bancada por dia (padrão: 480)          |
| limite_maquinas_simultaneas | INT         | Sim         | Máquinas simultâneas na oficina (padrão: 8)       |
| dias_funcionamento          | SMALLINT[]  | Sim         | Dias de expediente (1 = seg ... 7 = dom)          |
| fuso_horario                | VARCHAR(50) | Sim         | Fuso da agenda (padrão: America/Fortaleza)        |
| permite_simulador           | BOOLEAN     | Sim         | Trava do simulador de demonstração (ADR-011)      |
| atualizado_em               | TIMESTAMPTZ | Sim         | Data da última alteração                          |

## portal_tentativas_consulta {-}

Tabela privada com RLS sem acesso direto; somente a função `consultar_os_publica` lê e grava registros (RNF04).

| Coluna    | Tipo        | Obrigatório | Descrição                                          |
|-----------|-------------|-------------|----------------------------------------------------|
| id        | BIGSERIAL   | Sim         | Chave primária                                     |
| ip_hash   | TEXT        | Sim         | Hash MD5 do IP de origem (sem IP em texto claro)   |
| criado_em | TIMESTAMPTZ | Sim         | Momento da tentativa inválida (limpeza após 1 h)   |

## Cadastro de operadores e convites {-}

Três tabelas dão suporte ao cadastro por convite com confirmação OTP de 6 dígitos por e-mail (RF01 / RNF04):

| Tabela              | Colunas principais                                     | Papel                                                                 |
|---------------------|--------------------------------------------------------|-----------------------------------------------------------------------|
| perfis_operadores   | `user_id`, `nome`, `email`, `criado_em`, `autorizado`  | Perfil criado por gatilho; `autorizado` libera o acesso aos dados.    |
| convites_cadastro   | `id`, `codigo_hash`, `rotulo`, `ativo`, `atualizado_em` | Guarda o hash SHA-256 do convite ativo (sem leitura pública).         |
| convite_tentativas  | `id`, `ip_hash`, `tentado_em`                          | Limite em 15 minutos: 5 códigos inválidos por IP e 10 no cadastro.    |

## Funções e gatilhos do banco {-}

| Função / Gatilho                | Acesso        | O que faz                                                                    |
|---------------------------------|---------------|------------------------------------------------------------------------------|
| consultar_os_publica            | Público (RPC) | Consulta status, máquina, laudo e previsão sem PII, com rate limit por IP.   |
| disponibilidade_publica_bancada | Público (RPC) | Retorna nível de lotação por dia na agenda online pública, sem PII.          |
| validar_convite_cadastro        | Público (RPC) | Valida código de convite (SHA-256) com rate limit por IP antes do cadastro.  |
| status_convite_cadastro         | Operador      | Informa metadados do convite ativo na tela Ajustes, sem expor o código.      |
| definir_convite_cadastro        | Operador      | Rotaciona o código de convite da oficina (mínimo 6 caracteres).              |
| eh_operador                     | Autenticado   | Diz se a conta está autorizada; é a condição de todas as políticas RLS.      |
| montar_cenario_demonstracao     | Operador      | Simulador: apaga o movimento da oficina e recria o cenário de demonstração.  |
| registrar_perfil_operador       | Gatilho       | Cria o perfil e autoriza a conta somente se o convite conferir.              |
| descartar_convite_dos_metadados | Gatilho       | Remove o convite dos metadados da conta.                                     |
| ocupacao_bancada                | Autenticado   | Calcula OS agendadas, minutos ocupados, livres e lotação por dia (até 90 d). |
| sugerir_dia_bancada             | Autenticado   | Sugere o primeiro dia útil nos próximos 60 dias com espaço para o serviço.   |
| lotacao_oficina                 | Autenticado   | Conta máquinas fisicamente na oficina frente ao limite configurado (RN05).   |
| preencher_triagem_pelo_servico  | Gatilho       | Copia modalidade e duração padrão do serviço escolhido na abertura (RN02).   |

# Referências {-}

- BRASIL. Lei nº 8.078, de 11 de setembro de 1990. Código de Defesa do Consumidor.
- OBJECT MANAGEMENT GROUP. *Unified Modeling Language (UML)*, versão 2.5.1, 2017.
- PRESSMAN, Roger S.; MAXIM, Bruce R. *Engenharia de Software: uma abordagem profissional*. 8. ed. Porto Alegre: AMGH, 2016.
- SOMMERVILLE, Ian. *Engenharia de Software*. 10. ed. São Paulo: Pearson, 2018.
