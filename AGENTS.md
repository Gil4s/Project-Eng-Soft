# AGENTS — Projeto Engenharia de Software (CosturaOS / Manutenção de Máquinas)

> Instruções e perfil de agentes para o repositório `Project Eng Soft`.

---

## Perfil para Agentes

- **Nicho:** `ui-produto` | `backend-dados` | `desktop-local`
- **Vault:** `01-projects/projeto-eng-soft`
- **Disciplina:** Engenharia de Software (Graduação em Ciência da Computação / TI)
- **Metodologia:** Scrum Adaptado (Scrumban) com Sprints de 1 a 2 semanas e Dailies assíncronas
- **Tech Lead & Arquiteto:** Guilherme Silva Aguiar (Gil)

---

## Equipe do Projeto

| Integrante | Papel | Foco Principal |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Tech Lead / Arquiteto / Scrum Master | Arquitetura, Scaffolding, DevOps/CI-CD, Code Review, Backend Core |
| **João Victor Ferreira da Silva** | Frontend Developer | Interfaces (React/Tailwind), Componentes, Telas de OS e UX |
| **Lucas Assis da Costa Pereira** | Full Stack Developer | Regras de negócio, Endpoints de API, Gestão de Equipamentos |
| **Anderson da Cruz Almeida** | Full Stack Developer | Status de bancada, Histórico de manutenção, Validações |
| **Roniere Freire de Oliveira Junior** | Full Stack Developer | Clientes, Laudos técnicos, Orçamentos e Relatórios |

---

## Stack e Fronteiras Arquiteturais

- **Frontend Core:** React + Vite + TypeScript + Tailwind CSS + shadcn/ui.
- **Backend & Dados:** TypeScript / Serverless API + Supabase (PostgreSQL gratuito) com Realtime.
- **Desktop Nativo (Oficina):** Tauri v2 (Rust) envelopando o frontend Vite para operação de balcão e hardware local.
- **Hospedagem Web:** Vercel (deploy contínuo automático de previews para PRs e produção).
- **Gateways Sandbox:** Mercado Pago (PIX e Cartão) / Stripe.
- **Modelagem & Diagramas:** Lucidchart para entregas acadêmicas (UML) e Mermaid no Markdown para documentação viva.

### Regras de Camadas (Clean Architecture Simplificada)
1. **Domain:** Entidades (`Cliente`, `Equipamento`, `OrdemServico`, `ItemServicoPeca`) puras, sem dependência de framework, banco ou UI.
2. **Application / Use Cases:** Casos de uso e orquestração de regras de negócio (abrir OS, atualizar status, calcular orçamento).
3. **Infrastructure:** Adaptadores de banco (Supabase/PostgreSQL/SQLite), integrações de pagamento e drivers de impressão.
4. **UI:** Componentes React e páginas visuais.

---

## Convenções de Git e Fluxo de Trabalho

- **Branches:** `main` (produção e entrega acadêmica, protegida), `develop` (desenvolvimento da sprint), `feature/<nome>` (tarefas individuais).
- **Commits:** Conventional Commits em inglês (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- **Code Review:** Nenhum merge em `develop` ou `main` ocorre sem a revisão e aprovação explícita do Tech Lead (Gil).
- **Quadro de Tarefas:** Trello ou GitHub Projects com colunas Kanban claras.

---

## Checklist de Início para Agentes

Antes de realizar tarefas não triviais:
1. Ler `Sessions.md` do vault (`01-projects/projeto-eng-soft/Sessions.md`).
2. Ler `Pendencias.md` do vault (`01-projects/projeto-eng-soft/Pendencias.md`).
3. Ler `Features.md` do vault (`01-projects/projeto-eng-soft/Features.md`).
4. Confirmar branch de trabalho (nunca commitar direto na `main`).
5. Não alterar arquivos de outros módulos sem necessidade.

---

## Fechamento de Sessão

Ao encerrar qualquer sessão de desenvolvimento relevante:
- Atualizar `Sessions.md` no vault.
- Atualizar `Pendencias.md` no vault.
- Atualizar `Features.md` caso novas regras tenham sido decididas.
