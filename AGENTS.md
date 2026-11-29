# AGENTS — Projeto Engenharia de Software (CosturaOS / Manutenção de Máquinas)

> Instruções e perfil de agentes para o repositório `Project Eng Soft`.

---

## Perfil para Agentes

- **Nicho:** `ui-produto` | `backend-dados` | `desktop-local`
- **Vault:** `01-projects/projeto-eng-soft`
- **Disciplina:** Engenharia de Software (Graduação em Ciência da Computação / TI)
- **Metodologia:** Kanban (quadro no Trello, limite de 2 cards em andamento por pessoa)
- **Tech Lead & Arquiteto:** Guilherme Silva Aguiar (Gil)

---

## Equipe do Projeto

| Integrante | Papel | Foco Principal |
|---|---|---|
| **Guilherme Silva Aguiar (Gil)** | Back end · Tech Lead | Supabase, migrações, RLS, Tauri/Rust, CI/CD, releases, revisão de todos os PRs (acesso a todas as áreas) |
| **Lucas Assis da Costa Pereira** | Back end | Regras de negócio (application), acesso ao banco, pagamentos, garantia, testes de regra |
| **Roniere Freire de Oliveira Junior** | Front end · Repr. da oficina | Login, clientes, máquinas, abertura de OS com checklist e triagem |
| **Anderson da Cruz Almeida** | Front end | Painel Kanban da bancada, laudo e orçamento, envio pelo WhatsApp |
| **João Victor Ferreira da Silva** | Front end · UI/UX | Design system, portal do cliente, entrega, pagamento e garantia |

---

## Stack e Fronteiras Arquiteturais

- **Frontend Core:** React + Vite + TypeScript + Tailwind CSS + shadcn/ui.
- **Backend & Dados:** TypeScript / Serverless API + Supabase (PostgreSQL gratuito) com Realtime. Um único projeto, `costuraos`, com login de teste compartilhado e sem cadastro público. A triagem vem do catálogo `servicos` (ADR-006), e a agenda usa as funções `ocupacao_bancada`, `sugerir_dia_bancada` e `lotacao_oficina`. Os dados de demonstração ficam em `supabase/seed/`.
- **Releases:** o app desktop se atualiza sozinho pelas versões publicadas no repositório público `Gil4s/costuraos-releases` (ADR-008).
- **Desktop Nativo (Oficina):** Tauri v2 (Rust) envelopando o frontend Vite para operação de balcão e hardware local.
- **Hospedagem Web:** Vercel (deploy contínuo automático de previews para PRs e produção).
- **Gateways Sandbox:** Mercado Pago (PIX e Cartão) / Stripe.
- **Modelagem & Diagramas:** Lucidchart para entregas acadêmicas (UML) e Mermaid no Markdown para documentação viva.

### Regras de Camadas (Clean Architecture Simplificada)
1. **Domain:** Entidades (`Cliente`, `Equipamento`, `Servico`, `OrdemServico`, `ItemServicoPeca`) puras, sem dependência de framework, banco ou UI.
2. **Application / Use Cases:** Casos de uso e orquestração de regras de negócio (abrir OS, atualizar status, calcular orçamento).
3. **Infrastructure:** Adaptadores de banco (Supabase/PostgreSQL/SQLite), integrações de pagamento e drivers de impressão.
4. **UI:** Componentes React e páginas visuais.

---

## Convenções de Git e Fluxo de Trabalho

- **Branches:** `main` (versões lançadas, protegida), `develop` (integração, protegida), `dev/<nome>` (uma por integrante, ver `TEAM.md`) e `fix/<descrição>` (sai da `main` para correção urgente). Tudo entra por PR; a branch pessoal se atualiza com merge (`git pull origin develop`), nunca com rebase.
- **Sem marca de IA:** nenhum commit, PR ou arquivo entregue pode ter `Co-Authored-By` de ferramenta de IA ou "Generated with". O hook `.githooks/commit-msg` e o CI recusam.
- **Documentação:** mudança de comportamento atualiza `docs/` no mesmo PR; a documentação de entrega ganha versão nova a cada merge na `main` (ver `CONTRIBUTING.md`).
- **Commits:** Conventional Commits em inglês (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- **Code Review:** Nenhum merge em `develop` ou `main` ocorre sem a revisão e aprovação explícita do Tech Lead (Gil).
- **Quadro de Tarefas:** Trello, quadro único [CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos) (não crie outro quadro nem workspace: o plano gratuito tem limite de 10 quadros). À esquerda, a lista Guia e cores (legenda, regras, links e setup); depois, os miniquadros internos Back end · Backlog / A fazer e Front end · Backlog / A fazer; à direita, Em andamento, Em revisão e Concluído. Cada card é pintado inteiro com a cor do dono, e o nome segue `Nome · tarefa`.
- **Reuniões e execução:** atas semanais, linha do tempo e treinamento de Git Flow em `docs/09-execucao/`. A data de cada ata é a data real da reunião.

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
