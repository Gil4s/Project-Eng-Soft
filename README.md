# CosturaOS — Sistema de Gestão de Manutenção de Máquinas de Costura e Bordar

> Projeto desenvolvido para a disciplina de **Engenharia de Software** (Graduação em Ciência da Computação / Tecnologia — UFERSA 2026.2).

---

## 🎯 Objetivo do Projeto

Desenvolver uma solução de software robusta, moderna e de alto impacto operacional para oficinas especializadas em **manutenção e conserto de máquinas de costura mecânicas/industriais e máquinas de bordar computadorizadas**.

O sistema resolve gargalos críticos de controle de balcão:
- **Fluxo por encomenda com limitação de espaço físico:** Controle visual de ocupação de bancada e fila de espera.
- **Checklist Digital Obrigatório de Acessórios:** Prevenção formal contra extravios de pedais, cabos, calcadores e bastidores.
- **Diferenciação de tempos operacionais:** Tratamento ágil para reparos rápidos (~40 minutos) vs diagnósticos complexos e desmontagem (~4 horas).
- **Transparência e comunicação:** Notificação de orçamentos no WhatsApp e Portal Público Web para que o cliente acompanhe o status da sua máquina pelo smartphone.
- **Rastreabilidade e garantia:** Histórico completo de manutenções por número de série e emissão de termo de garantia técnica de 90 dias (CDC).

---

## 👥 Equipe e Atribuições

| Integrante | Papel | Responsabilidades |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Tech Lead / Arquiteto / Scrum Master | Arquitetura, DevOps/CI-CD, Code Review, Backend Core, Modelagem UML |
| **João Victor Ferreira da Silva** | Frontend Developer | Interfaces visuais em React, Tailwind, Telas de OS e UX |
| **Lucas Assis da Costa Pereira** | Full Stack Developer | Regras de negócio, Endpoints de API e Gestão de Equipamentos |
| **Anderson da Cruz Almeida** | Full Stack Developer | Fila de bancada, Validações e Histórico de Manutenção |
| **Roniere Freire de Oliveira Junior** | Full Stack Developer | Cadastro de clientes, Laudo técnico, Orçamentos e Relatórios |

---

## 🛠️ Stack Tecnológica

- **Frontend:** React, Vite, TypeScript, Tailwind CSS, shadcn/ui.
- **Backend & Banco de Dados:** TypeScript, API Serverless, **Supabase** (PostgreSQL gratuito em nuvem com Realtime).
- **Desktop Nativo (Oficina):** **Tauri v2 (Rust)** empacotando a interface web para operação ultraleve (< 50MB RAM) e impressão de etiquetas.
- **Deploy & Hospedagem Web:** **Vercel** (Deploy contínuo integrado ao GitHub).
- **Pagamentos (Sandbox de Testes):** Mercado Pago Developers (PIX Dinâmico e Cartão).
- **Modelagem de Software:** Lucidchart (Diagramas formais UML da disciplina) e PlantUML/Mermaid (documentação viva).

---

## 📁 Estrutura de Documentação e Guias

- 🤖 **Contexto para IAs (Claude / Cursor / Codex):** [`CLAUDE.md`](CLAUDE.md) e [`AGENTS.md`](AGENTS.md).
- 📚 **Pasta de Documentação Completa:** [`docs/`](docs/).
  - [Visão e Escopo](docs/01-visao-escopo/visao-e-escopo.md)
  - [Requisitos Funcionais e Regras de Negócio](docs/02-requisitos/)
  - [Modelagem UML e Blueprints](docs/03-modelagem-uml/)
  - [Banco de Dados e Script SQL Supabase](docs/04-banco-dados/)
  - [Arquitetura e Decisões Técnicas (ADRs)](docs/05-arquitetura/)
  - [Cronograma UFERSA 2026.2 e Equipe](docs/06-metodologia-cronograma/)
  - [Prompt Mestre Claude + Lucidchart](docs/07-prompts-ia/CLAUDE_LUCIDCHART_PROMPT.md)
  - [Caderno de PDFs Prontos para Entrega](docs/dist-pdf/)
- 🎨 **Blueprints para o Lucidchart:** [`LUCIDCHART_UML_BLUEPRINT.md`](LUCIDCHART_UML_BLUEPRINT.md).

---

## 🔄 Metodologia de Processo de Software

- **Modelo:** **Scrum Adaptado (Scrumban)**
  - Sprints curtas (1 a 2 semanas) para entregas incrementais frequentes.
  - Dailies assíncronas no grupo da equipe.
  - Reunião semanal de alinhamento e Sprint Planning.
- **Versionamento:** **GitFlow Simplificado** (`main` protegida, `develop`, `feature/*`), com Conventional Commits e Pull Requests revisados pelo Tech Lead.

---

## 📚 Referências Teóricas

- **Ian Sommerville** — *Engenharia de Software* (9ª/10ª Edição).
- **Roger S. Pressman** — *Engenharia de Software: Uma Abordagem Profissional*.
- **Ken Schwaber & Jeff Sutherland** — *O Guia do Scrum*.
