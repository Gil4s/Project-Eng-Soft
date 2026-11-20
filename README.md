# CosturaOS — Sistema de Gestão de Manutenção de Máquinas de Costura e Bordar

> Projeto desenvolvido para a disciplina de **Engenharia de Software** (Graduação em Ciência da Computação / Tecnologia — UFERSA 2026.2).

---

## Objetivo do Projeto

Desenvolver uma solução de software robusta, moderna e de alto impacto operacional para oficinas especializadas em **manutenção e conserto de máquinas de costura mecânicas/industriais e máquinas de bordar computadorizadas**.

O sistema resolve gargalos críticos de controle de balcão:
- **Fluxo por encomenda com limitação de espaço físico:** Controle visual de ocupação de bancada e fila de espera.
- **Checklist Digital Obrigatório de Acessórios:** Prevenção formal contra extravios de pedais, cabos, calcadores e bastidores.
- **Diferenciação de tempos operacionais:** Tratamento ágil para reparos rápidos (~40 minutos) vs diagnósticos complexos e desmontagem (~4 horas).
- **Transparência e comunicação:** Notificação de orçamentos no WhatsApp e Portal Público Web para que o cliente acompanhe o status da sua máquina pelo smartphone.
- **Rastreabilidade e garantia:** Histórico completo de manutenções por número de série e emissão de termo de garantia técnica de 90 dias (CDC).

---

## Equipe e Atribuições

| Integrante | Papel | Responsabilidades |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Back end · Tech Lead | Supabase, migrações, RLS, Tauri/Rust, CI/CD, releases, revisão de todos os PRs (acesso a todas as áreas) |
| **Lucas Assis da Costa Pereira** | Back end | Regras de negócio (application), acesso ao banco, pagamentos, garantia, testes de regra |
| **Roniere Freire de Oliveira Junior** | Front end · Repr. da oficina | Login, clientes, máquinas, abertura de OS com checklist e triagem |
| **Anderson da Cruz Almeida** | Front end | Painel Kanban da bancada, laudo e orçamento, envio pelo WhatsApp |
| **João Victor Ferreira da Silva** | Front end · UI/UX | Design system, portal do cliente, entrega, pagamento e garantia |

---

## Como começar

1. Prepare a máquina seguindo o [`SETUP.md`](SETUP.md).
2. `npm install` e `npm run doctor`.
3. `npm run dev:desktop` (app do balcão) ou `npm run dev:portal` (portal do cliente).

```
apps/desktop      app do balcão (Tauri v2 + React + TypeScript)
apps/portal       portal do cliente (React + TypeScript)
packages/shared   tipos do domínio e cliente do Supabase
supabase          migrações do banco central
docs              documentação de engenharia (fonte da entrega)
```

---

## Stack Tecnológica

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui.
- **Backend & Banco de Dados:** TypeScript, API Serverless, **Supabase** (PostgreSQL gratuito em nuvem com Realtime).
- **Desktop Nativo (Oficina):** **Tauri v2 (Rust)** empacotando a interface web para operação ultraleve (< 50MB RAM) e impressão de etiquetas.
- **Deploy & Hospedagem Web:** **Vercel** (Deploy contínuo integrado ao GitHub).
- **Pagamentos (Sandbox de Testes):** Mercado Pago Developers (PIX Dinâmico e Cartão).
- **Modelagem de Software:** Lucidchart (Diagramas formais UML da disciplina) e PlantUML/Mermaid (documentação viva).

---

## Estrutura de Documentação e Guias

- **Contexto para IAs (Claude / Cursor / Codex):** [`CLAUDE.md`](CLAUDE.md) e [`AGENTS.md`](AGENTS.md).
- **Pasta de Documentação Completa:** [`docs/`](docs/).
  - [Visão e Escopo](docs/01-visao-escopo/visao-e-escopo.md)
  - [Requisitos Funcionais e Regras de Negócio](docs/02-requisitos/)
  - [Modelagem UML e Blueprints](docs/03-modelagem-uml/)
  - [Banco de Dados e Script SQL Supabase](docs/04-banco-dados/)
  - [Arquitetura e Decisões Técnicas (ADRs)](docs/05-arquitetura/)
  - [Cronograma UFERSA 2026.2 e Equipe](docs/06-metodologia-cronograma/)
  - [Guia de Componentes do Front End](docs/08-frontend/guia-de-componentes.md)
  - [Registro de Execução: linha do tempo, atas e treinamento](docs/09-execucao/README.md)
  - [Prompt Mestre Claude + Lucidchart](docs/07-prompts-ia/CLAUDE_LUCIDCHART_PROMPT.md)
  - [Caderno de PDFs Prontos para Entrega](docs/dist-pdf/)
- **Blueprints para o Lucidchart:** [`LUCIDCHART_UML_BLUEPRINT.md`](LUCIDCHART_UML_BLUEPRINT.md).

---

## Metodologia de Processo de Software

- **Modelo:** **Kanban** no Trello, com três quadros num único workspace: [CosturaOS · Comece aqui](https://trello.com/b/9l88TeCj/costuraos-comece-aqui) (legenda e regras), [CosturaOS · Back end](https://trello.com/b/20kHCqwC/costuraos-back-end) e [CosturaOS · Front end](https://trello.com/b/p3eiT83i/costuraos-front-end). Colunas Backlog → A fazer → Em andamento → Em revisão → Concluído, com limite de 2 cards em andamento por pessoa e uma cor por pessoa.
- **Versionamento:** `main` (versões lançadas) ← `develop` (integração) ← uma branch por integrante (`dev/<nome>`), tudo por Pull Request, com Conventional Commits e revisão do Tech Lead. Correções urgentes saem da `main` em `fix/<descrição>`.
- **Execução:** reuniões semanais com ata, linha do tempo e treinamento de Git Flow em [`docs/09-execucao/`](docs/09-execucao/README.md).
- **Regras completas:** [`CONTRIBUTING.md`](CONTRIBUTING.md) · **Divisão do trabalho:** [`TEAM.md`](TEAM.md) · **Preparar a máquina:** [`SETUP.md`](SETUP.md)

---

## Referências Teóricas

- **Ian Sommerville** — *Engenharia de Software* (9ª/10ª Edição).
- **Roger S. Pressman** — *Engenharia de Software: Uma Abordagem Profissional*.
- **Ken Schwaber & Jeff Sutherland** — *O Guia do Scrum*.
