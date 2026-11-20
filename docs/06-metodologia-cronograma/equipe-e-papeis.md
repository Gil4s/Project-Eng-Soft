# Equipe e Matriz de Responsabilidades — CosturaOS

> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Composição:** 5 Integrantes

---

## 1. Atribuições da Equipe

| Integrante | Papel Formal | Responsabilidade Principal no Projeto |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Back end · Tech Lead | Supabase, migrações, RLS, Tauri/Rust, CI/CD, releases, revisão de todos os PRs (acesso a todas as áreas) |
| **Lucas Assis da Costa Pereira** | Back end | Regras de negócio (application), acesso ao banco, pagamentos, garantia, testes de regra |
| **Roniere Freire de Oliveira Junior** | Front end · Repr. da oficina | Login, clientes, máquinas, abertura de OS com checklist e triagem |
| **Anderson da Cruz Almeida** | Front end | Painel Kanban da bancada, laudo e orçamento, envio pelo WhatsApp |
| **João Victor Ferreira da Silva** | Front end · UI/UX | Design system, portal do cliente, entrega, pagamento e garantia |

---

## 2. Política de Code Review e Governança

- **Fluxo de trabalho:** Kanban no Trello (Backlog → A fazer → Em andamento → Em revisão → Concluído).
- **Branching Model:** `main` (versões lançadas, protegida) ➔ `develop` (integração, protegida) ➔ `dev/<nome>` (uma branch por integrante). Correções urgentes saem da `main` em `fix/<descrição>`. Passo a passo no [treinamento de Git Flow](../09-execucao/treinamento-git-flow.md).
- **Aprovação de Pull Requests:** Nenhum PR é mesclado em `develop` ou `main` sem a revisão e aprovação explícita do Tech Lead (Gil).
- **Commits:** Conventional Commits estritamente em inglês (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
