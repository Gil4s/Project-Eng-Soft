---
title: "CosturaOS"
subtitle: "Documentação de Engenharia de Software: Visão, Requisitos e Modelagem"
author:
  - "Guilherme Silva Aguiar · João Victor Ferreira da Silva · Lucas Assis da Costa Pereira"
  - "Anderson da Cruz Almeida · Roniere Freire de Oliveira Junior"
date: "Universidade Federal Rural do Semi-Árido (UFERSA) · Engenharia de Software 2026.2 · Versão 3.0 · 03/11/2026"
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
| Casos de uso (diagrama UML e especificações) | Seção 4 |
| Diagrama de classes (UML)          | Seção 5         |
| Diagrama Entidade-Relacionamento   | Seção 6         |
| Máquina de estados e diagrama de sequência | Apêndices A e B |
| Dicionário de dados completo       | Apêndice C      |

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
| Lucidchart  | Diagramas UML (casos de uso, classes, estados, sequência) e DER |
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
| Login dos operadores da oficina                               | Emissão de nota fiscal (NF-e / NFC-e)                     |
| Cadastro de clientes e máquinas                               | Controle de estoque e venda de produtos                   |
| Checklist de acessórios na entrada e na devolução             | Pagamentos reais (só ambiente de testes — Sandbox)        |
| Abertura de OS com triagem de tempo                           | Aplicativo nas lojas Google Play / App Store              |
| Painel de bancada (Kanban) com alerta de capacidade           | API paga do WhatsApp Business                             |
| Laudo técnico e orçamento (mão de obra + peças)               |                                                           |
| Envio de orçamento e aviso pelo WhatsApp (link `wa.me`)       |                                                           |
| Portal público de consulta da OS                              |                                                           |
| Registro de pagamento (dinheiro, PIX e cartão em Sandbox)     |                                                           |
| Termo de garantia de 90 dias e histórico por número de série  |                                                           |

## Premissas e restrições

- Entrega final do projeto em **20/11/2026**, 17 dias antes do fim das aulas (07/12/2026).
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

## Especificação dos casos de uso

Todos os casos de uso do técnico têm como pré-condição o operador estar autenticado (RF01).

### CSU01 — Cadastrar / Buscar Cliente

- **Objetivo:** encontrar o cliente ou cadastrá-lo rapidamente.
- **Fluxo principal:**
    1. O técnico digita telefone/WhatsApp, nome ou CPF/CNPJ.
    2. O sistema mostra os clientes encontrados.
    3. O técnico seleciona o cliente.
- **Fluxo alternativo — cliente novo:** o técnico informa nome, telefone e WhatsApp (obrigatórios), CPF/CNPJ e endereço (opcionais), e o sistema salva o cadastro.
- **Pós-condição:** cliente disponível para a abertura da OS.

### CSU02 — Cadastrar Máquina

- **Objetivo:** vincular a máquina ao cliente.
- **Fluxo principal:**
    1. O sistema lista as máquinas do cliente.
    2. O técnico seleciona uma máquina ou cadastra uma nova (tipo, marca, modelo, número de série e estado de conservação).
- **Fluxo alternativo — máquina que já veio antes:** ao localizar o número de série, o sistema mostra o histórico de OS e peças trocadas (RF14).
- **Pós-condição:** máquina vinculada ao cliente.

### CSU03 — Registrar Checklist de Acessórios

- **Objetivo:** registrar o que o cliente deixou junto com a máquina.
- **Fluxo principal:**
    1. O sistema mostra a lista: pedal, cabo de força, caixa de bobina, bobinas, calcadores, bastidores e outros itens.
    2. O técnico marca os itens, conferindo com o cliente.
    3. O sistema grava a conferência com data e hora.
- **Regra:** sem checklist confirmado a OS não avança para Em Diagnóstico (RN01).
- **Pós-condição:** checklist de entrada registrado.

### CSU04 — Abrir OS e Triar Tempo

- **Objetivo:** registrar a entrada da máquina na oficina.
- **Fluxo principal:**
    1. O técnico identifica o cliente (inclui CSU01).
    2. O técnico seleciona ou cadastra a máquina (inclui CSU02).
    3. O técnico descreve o defeito relatado.
    4. O técnico registra os acessórios (inclui CSU03).
    5. O técnico classifica o serviço como Rápido (~40 min) ou Complexo (~4 h) (RN02).
    6. O sistema gera o número da OS e grava tudo com status Recebida.
    7. O sistema oferece o envio do comprovante de entrada pelo WhatsApp.
- **Pós-condição:** OS na fila da bancada, com histórico iniciado.

### CSU05 — Gerenciar Fila de Bancada

- **Objetivo:** acompanhar e mover as OS pelo fluxo de trabalho.
- **Fluxo principal:**
    1. O técnico abre o painel Kanban.
    2. O sistema mostra as OS por status e a ocupação da bancada.
    3. O técnico move a OS para o próximo status permitido.
    4. O sistema registra a mudança no histórico, com data e responsável.
- **Fluxos alternativos:**
    - **Bancada lotada:** ao atingir o limite, o sistema exibe alerta (RN05).
    - **Falta de peça:** a OS vai para Aguardando Peça e volta ao reparo quando a peça chega (RN04).
- **Pós-condição:** status atualizado e registrado no histórico.

### CSU06 — Emitir Laudo e Orçamento

- **Objetivo:** registrar o diagnóstico e o valor do conserto.
- **Fluxo principal:**
    1. O técnico escreve o laudo.
    2. O técnico adiciona os itens: serviços e peças, com quantidade e valor unitário.
    3. O sistema calcula subtotais, desconto e total.
    4. A OS passa para Aguardando Aprovação.
- **Ponto de extensão:** envio do orçamento pelo WhatsApp (CSU07).
- **Fluxos alternativos:**
    - **Aprovado:** o técnico registra o aceite (WhatsApp ou balcão) e a OS vai para Em Bancada (RN03).
    - **Recusado:** a OS vai para Recusada e aguarda a retirada.
- **Pós-condição:** orçamento registrado e decisão do cliente anotada.

### CSU07 — Enviar Orçamento pelo WhatsApp (estende CSU06)

- **Objetivo:** mandar o orçamento ao cliente com 1 clique.
- **Fluxo principal:**
    1. O técnico aciona "Enviar pelo WhatsApp".
    2. O sistema monta a mensagem com número da OS, máquina, itens, total e link do portal.
    3. O sistema abre o link `wa.me` com a mensagem preenchida.
    4. O técnico confere e envia.
- **Pós-condição:** envio anotado no histórico da OS.

### CSU08 — Consultar Status da OS (Portal Público)

- **Ator:** Cliente Final.
- **Objetivo:** saber o andamento sem ligar para a oficina.
- **Fluxo principal:**
    1. O cliente abre o portal no celular.
    2. Informa o número da OS e os 4 últimos dígitos do celular (RN07).
    3. O sistema mostra a máquina, o status, o laudo e a previsão; se estiver Pronta, avisa que pode retirar.
- **Fluxo de exceção:** dados errados ou excesso de tentativas → mensagem genérica, sem dizer se a OS existe (RNF04).
- **Pós-condição:** nenhuma alteração nos dados (somente leitura).

### CSU09 — Registrar Pagamento (estende CSU11 quando a OS foi reparada)

- **Ator secundário:** Gateway Sandbox (só PIX e cartão).
- **Objetivo:** quitar a OS.
- **Fluxo principal:**
    1. O técnico escolhe a forma de pagamento: dinheiro, PIX ou cartão.
    2. **Dinheiro:** o técnico registra o valor recebido.
    3. **PIX ou cartão:** o sistema gera a cobrança no Sandbox e aguarda a confirmação.
    4. Com o pagamento aprovado, a OS fica quitada.
- **Fluxo de exceção:** pagamento recusado → o técnico escolhe outra forma.
- **Pós-condição:** pagamento registrado (RN08).

### CSU10 — Emitir Termo de Garantia 90 dias (estende CSU11 quando a OS foi reparada e paga)

- **Objetivo:** formalizar a garantia legal do serviço.
- **Fluxo principal:**
    1. O sistema gera o termo com os dados da OS, os itens cobertos, a data de retirada e a validade de 90 dias.
    2. O técnico imprime o termo ou envia pelo WhatsApp.
- **Regra:** só há garantia para serviço concluído e pago (RN06).
- **Pós-condição:** termo de garantia emitido.

### CSU11 — Registrar Entrega e Conferir Devolução

- **Objetivo:** devolver a máquina com tudo o que o cliente deixou.
- **Fluxo principal (OS reparada):**
    1. O cliente chega para retirar a máquina.
    2. O sistema mostra os acessórios registrados na entrada e o técnico confere cada um com o cliente (RN01).
    3. O técnico registra o pagamento (CSU09).
    4. O sistema emite o termo de garantia (CSU10).
    5. A OS passa para Entregue.
- **Fluxo alternativo — OS recusada:** depois da conferência, a OS passa para Entregue, sem cobrança de reparo e sem garantia.
- **Pós-condição:** devolução conferida e ciclo da OS encerrado.

# Diagrama de classes

## Diagrama

![Figura 2 — Diagrama de classes de domínio do CosturaOS](img/02-diagrama-classes.png){width=100%}

O diagrama mostra os atributos e operações principais de cada classe. A lista completa de campos está no dicionário de dados (Apêndice C).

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

A figura mostra as chaves e as colunas principais de cada tabela, com os mesmos nomes do script do banco (`schema.sql`). Todas as colunas, tipos e obrigatoriedades estão no Apêndice C.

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

# Apêndice A — Máquina de estados da OS {-}

![Figura 4 — Ciclo de vida da Ordem de Serviço](img/03-maquina-estados.png){width=100%}

| Estado               | O que significa                                                | Como sai                                                      |
|----------------------|----------------------------------------------------------------|---------------------------------------------------------------|
| Recebida             | Máquina entrou com checklist conferido.                        | Técnico aloca na bancada → Em Diagnóstico                      |
| Em Diagnóstico       | Técnico avalia o defeito e prepara laudo e orçamento.          | Orçamento pronto → Aguardando Aprovação                        |
| Aguardando Aprovação | Orçamento enviado ao cliente.                                  | Aprovado → Em Bancada; reprovado → Recusada                    |
| Em Bancada           | Reparo em andamento (Executando Reparo ⇄ Aguardando Peça).     | Testes concluídos → Pronta, com aviso pelo WhatsApp            |
| Pronta               | Máquina testada, aguardando retirada.                          | Devolução conferida e OS paga → Entregue, com garantia         |
| Recusada             | Cliente não aprovou o orçamento.                               | Devolução conferida → Entregue, sem garantia                   |
| Entregue             | Máquina devolvida ao cliente. Estado final.                    | —                                                             |

# Apêndice B — Diagrama de sequência: abertura de OS {-}

![Figura 5 — Sequência da abertura de OS e envio do comprovante](img/04-diagrama-sequencia.png){width=100%}

| Passos | O que acontece                                                                                         |
|--------|--------------------------------------------------------------------------------------------------------|
| 1 a 3  | O técnico informa o telefone; a API busca ou cadastra o cliente no banco.                              |
| 4 e 5  | O técnico preenche máquina, checklist e tempo; a interface envia a OS para a API.                       |
| 6 a 8  | Em uma única transação, o banco grava máquina, OS, checklist e histórico, e devolve o número da OS.    |
| 9 e 10 | A interface abre o WhatsApp com o comprovante pronto (`wa.me`); o técnico confirma o envio.            |
| 11     | A OS aparece no painel da bancada.                                                                     |

# Apêndice C — Dicionário de dados {-}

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
