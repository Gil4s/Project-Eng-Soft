# Equipe e Matriz de Responsabilidades — CosturaOS

> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Composição:** 5 Integrantes

---

## 1. Atribuições da Equipe

| Integrante | Papel Formal | Responsabilidade Principal no Projeto |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Tech Lead / Arquiteto / Scrum Master | Arquitetura geral, Scaffolding, DevOps/CI-CD, Code Review, Backend Core e Modelagem UML no Lucidchart. |
| **João Victor Ferreira da Silva** | Frontend Developer & UI/UX | Telas em React/Tailwind, biblioteca de componentes shadcn/ui, UX das Ordens de Serviço e Portal Web. |
| **Lucas Assis da Costa Pereira** | Full Stack Developer | Regras de negócio, endpoints de API, validação com Zod e cadastro/catálogo de máquinas. |
| **Anderson da Cruz Almeida** | Full Stack Developer | Máquina de estados da OS, controle visual de ocupação de bancada e histórico por número de série. |
| **Roniere Freire de Oliveira Junior** | Full Stack Developer & Repr. Cliente | Módulo de clientes, laudo técnico, orçamentos, integração de WhatsApp e ponte com o domínio da oficina. |

---

## 2. Política de Code Review e Governança

- **Branching Model:** `main` (produção acadêmica, protegida) ➔ `develop` (desenvolvimento da sprint) ➔ `feature/<nome>` (tarefas individuais).
- **Aprovação de Pull Requests:** Nenhum PR é mesclado em `develop` ou `main` sem a revisão e aprovação explícita do Tech Lead (Gil).
- **Commits:** Conventional Commits estritamente em inglês (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
