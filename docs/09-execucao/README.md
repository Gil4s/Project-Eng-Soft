# Registro de execução

Como o CosturaOS saiu do planejamento e chegou à implementação. Este documento reúne:

- a linha do tempo, com uma evidência para cada etapa;
- as reuniões da equipe e as atas;
- o treinamento no fluxo de trabalho;
- as tecnologias e ferramentas adotadas.

Ele é atualizado depois de cada reunião.

| Documento | Conteúdo |
|---|---|
| Este arquivo | Linha do tempo, reuniões, treinamento e tecnologias |
| [`alinhamento-v0.6.0.md`](alinhamento-v0.6.0.md) | Divisão de tarefas da `v0.6.0` por integrante, branches, cards no Trello e ordem de PRs |
| [`treinamento-git-flow.md`](treinamento-git-flow.md) | Material do treinamento: branches, ciclo de um card, testes e correção urgente |
| [`atas/`](atas/) | Uma ata por reunião, no [modelo](atas/modelo.md) |

## 1. Linha do tempo

Cada etapa aponta para algo que pode ser conferido: commit, PR, card ou documento.

| Data | Etapa | O que foi feito | Evidência |
|---|---|---|---|
| 29/09/2026 | Início do projeto | Definição do domínio, da equipe e da stack. Entrevista de levantamento de requisitos com o representante da oficina (Roniere). | `docs/01-visao-escopo/`, `docs/02-requisitos/` |
| 01/10/2026 | Planejamento | Calendário da UFERSA 2026.2, marcos das Unidades II e III e cronograma de entregas. | `docs/06-metodologia-cronograma/cronograma-ufersa.md` |
| 02/11/2026 | Repositório | Repositório no GitHub com a documentação de engenharia: requisitos, casos de uso, classes, estados, DER e `schema.sql`. | commit `6bca7de` |
| 02 e 03/11/2026 | Unidade II | Correção dos diagramas, DER alinhado ao `schema.sql`, versões 3.0 e 3.1 da documentação, slides e roteiro da apresentação. | commits `f22a313` a `e8f9f77` |
| 07/11/2026 | Reunião semanal | Ata a registrar. | — |
| 09/11/2026 | Entrega da Unidade II | Versão 3.2 da documentação, com os casos de uso no modelo do SIGAA. | commit `20181b6` |
| 14/11/2026 | Reunião semanal | Ata a registrar. | — |
| 20/11/2026, 16h55 | Alinhamento da implementação | Kanban no Trello, Git Flow, divisão entre back end e front end, ambiente de desenvolvimento. | [ata de 20/11](atas/2026-11-20-alinhamento-implementacao.md) |
| 20/11/2026, 18h08 a 18h34 | Base da implementação | Monorepo (app desktop em Tauri, portal do cliente, pacote compartilhado, migração do banco). CI com testes e atualização automática do app. Regras de commit, guias da equipe e guia de componentes do front end. | commits `b03a9aa` a `e52a3ba`; [PR #1](https://github.com/Gil4s/Project-Eng-Soft/pull/1), merge `3e3fafa` |
| 20/11/2026 | Equipe no GitHub e no Trello | Branches pessoais atualizadas e proteção da `main` e da `develop`. Convites de colaborador aos quatro integrantes. Quadro único da equipe no Trello, com miniquadros internos de Back end e Front end. | [PR #2](https://github.com/Gil4s/Project-Eng-Soft/pull/2), merge `990d3c7`; Trello |
| 21/11/2026 | Banco, catálogo, agenda e releases | Supabase (`costuraos`), migrações de tempo real e catálogo de serviços (ADR-006), logo/ícone, repositório público de releases (ADR-008) e prova da atualização automática (`v0.1.0` → `v0.1.1`). | [PR #4](https://github.com/Gil4s/Project-Eng-Soft/pull/4), merge `ced9cfc`; `costuraos-releases` `v0.1.0` e `v0.1.1` |
| 29/11/2026 | Integração da equipe (`v0.2.0`) | Integração na `develop` dos módulos de todos os cinco integrantes (acesso a dados, bancada Kanban, laudo/orçamento, WhatsApp, login, clientes, design system, portal do cliente e entrega/pagamento/garantia) e publicação da `v0.2.0`. | [PR #5](https://github.com/Gil4s/Project-Eng-Soft/pull/5) a [PR #10](https://github.com/Gil4s/Project-Eng-Soft/pull/10), merge `70fe96e` |
| 29/11/2026 | Sistema completo no Supabase (`v0.3.0`) | Gateways reais no Supabase (Bancada, Orçamento, Entrega), sessão autenticada e Realtime, Catálogo de Serviços e Capacidade (`CSU12`), Agenda do técnico ao vivo (`RF08`), Máquinas + Histórico (`CSU02`/`RF14`), Abrir OS com Checklist e Triagem (`CSU03`/`CSU04`), etiqueta térmica em Rust e rate limit do portal público (`RNF04`). | [PR #12](https://github.com/Gil4s/Project-Eng-Soft/pull/12); `costuraos-releases` `v0.3.0` |
| 29/11/2026 | Lapidação de UX, auth e responsividade (`v0.3.1`) | `AuthProvider` sem corrida de login, tela de login redesenhada, sidebar/drawer responsivo, busca e máscaras de clientes, edição de clientes, validação RN01 na bancada, visual `shadcn/ui` unificado e fluxos diretos entre todas as telas. | [PR #13](https://github.com/Gil4s/Project-Eng-Soft/pull/13); `costuraos-releases` `v0.3.1` |
| 29/11/2026 | Janela própria, atualizações, cadastro com convite e instalador (`v0.4.0`) | Janela desktop própria sem piscar no Windows, fluxo proprietário de atualizações com progresso por etapas, modal de novidades pós-atualização, tela de cadastro com convite e confirmação por e-mail e instalador NSIS com identidade CosturaOS. | [PR #14](https://github.com/Gil4s/Project-Eng-Soft/pull/14), merge `a130617`; `costuraos-releases` `v0.4.0` |
| 29/11/2026 | Barra superior, card sintetizado e portal na Vercel (`v0.5.0`) | Barra superior operacional no desktop (com resumo ao vivo e menu limpo), card sintetizado de atualizações/novidades, portal web mobile-first com agenda online (cliente + operário) e cadastro por e-mail publicado na Vercel (`costuraos-portal.vercel.app`) com SMTP customizado e OTP de 6 dígitos. | [PR #15](https://github.com/Gil4s/Project-Eng-Soft/pull/15), [PR #16](https://github.com/Gil4s/Project-Eng-Soft/pull/16); `costuraos-releases` `v0.5.0`; Vercel |
| 29/11/2026 | Alinhamento e divisão da `v0.6.0` | Definição da simplificação da Bancada (4 colunas + modal Abrir Serviço), Agenda em Calendário Mapa de Calor + 3 Próximas Entregas e janela desktop fixa (`1080×680`), com 5 cards atribuídos no Trello e branches `dev/*` sincronizadas. | [PR #17](https://github.com/Gil4s/Project-Eng-Soft/pull/17); [`alinhamento-v0.6.0.md`](alinhamento-v0.6.0.md); Trello |
| 29/11/2026 | Base Back end da `v0.6.0` e cronograma Kanban | Janela desktop travada sem overscroll, resolução mínima `1080×680`, consulta mensal da Agenda (`ocupacao_bancada`), regras puras de mapa de calor + 3 próximas entregas, modelo simplificado de 4 colunas da Bancada (185 testes Web + 7 Rust) e atualização do cronograma para marcos do Kanban. | [PR #18](https://github.com/Gil4s/Project-Eng-Soft/pull/18), [PR #19](https://github.com/Gil4s/Project-Eng-Soft/pull/19); [`cronograma-ufersa.md`](../06-metodologia-cronograma/cronograma-ufersa.md) |
| 29/11/2026 | Simplificação de balcão e Agenda Mapa de Calor (`v0.6.0`) | Barra superior limpa (sem `Abrir OS`, sem versão duplicada e sem faixa de descrição), Bancada em 4 colunas espaçosas sem scroll horizontal com scroll vertical individual e botão grande `Abrir Serviço`, modal sobreposto `AbrirServicoDialog`, limpeza de siglas técnicas e Agenda com Calendário Mapa de Calor grande + 3 Próximas Entregas + modal do dia. | [PR #20](https://github.com/Gil4s/Project-Eng-Soft/pull/20), merge `af29e19`; `costuraos-releases` `v0.6.0` |
| 29/11/2026 | Documentação v4.0 e promoção oficial (`v1.0.0`) | Consolidação final da documentação de entrega (`v4.0`, Word + PDF + 5 separados), revisão da arquitetura/cronograma e primeiro merge oficial `develop → main` gerando a release `v1.0.0` assinada em `costuraos-releases`. | `docs/entrega/CosturaOS_Documentacao_Engenharia_Software.pdf`; `develop → main`; `costuraos-releases` `v1.0.0` |

## 2. Reuniões

A equipe se reúne **uma vez por semana, aos sábados**, e cada reunião semanal gera uma ata com as decisões e os próximos passos. Reuniões extras, como o alinhamento de 20/11, também têm ata. Os acompanhamentos curtos das 17h, combinados em 20/11, não geram ata própria: o que for decidido neles entra na ata da semana.

| Data | Tipo | Pauta | Ata |
|---|---|---|---|
| 07/11/2026 (sábado) | Semanal | A registrar | Pendente |
| 14/11/2026 (sábado) | Semanal | A registrar | Pendente |
| 20/11/2026 (sexta) | Extra: alinhamento | Kanban, Git Flow, divisão da equipe, ambiente | [2026-11-20](atas/2026-11-20-alinhamento-implementacao.md) |
| 21/11/2026 (sábado), 17h | Semanal | Acompanhamento e validação das entregas | Pendente |

Regras das atas:

- A data da ata é a data em que a reunião aconteceu.
- A ata pode partir das anotações automáticas do Google Meet (Gemini), sempre revisadas: elas erram nomes e resumem demais.
- Registre só o que é do projeto. Notas, assuntos de outras disciplinas e dados pessoais ficam fora.
- Decisão que muda uma regra do projeto também muda o documento da regra (`CONTRIBUTING.md`, `docs/`), e a ata aponta para essa mudança.

## 3. Treinamento da equipe

O fluxo de trabalho foi apresentado na reunião de 20/11:

- Guilherme explicou o Git Flow da equipe;
- Lucas e João Victor compartilharam a tela durante a instalação das ferramentas.

O material completo está em [`treinamento-git-flow.md`](treinamento-git-flow.md).

O treinamento de um integrante está concluído quando ele:

1. aceita o convite do repositório;
2. deixa o ambiente funcionando, com `npm run doctor` sem erro;
3. tem o primeiro PR mesclado na `develop` seguindo o ciclo do card.

| Integrante | Convite do GitHub | Ambiente | Primeiro PR |
|---|---|---|---|
| Guilherme Silva Aguiar | Dono do repositório | Pronto | [PR #1](https://github.com/Gil4s/Project-Eng-Soft/pull/1) |
| Lucas Assis da Costa Pereira | Aceito em 21/11 | Pronto | [PR #8](https://github.com/Gil4s/Project-Eng-Soft/pull/8) |
| João Victor Ferreira da Silva | Aceito em 21/11 | Pronto | [PR #10](https://github.com/Gil4s/Project-Eng-Soft/pull/10) |
| Anderson da Cruz Almeida | Aceito em 21/11 | Pronto | [PR #5](https://github.com/Gil4s/Project-Eng-Soft/pull/5) |
| Roniere Freire de Oliveira Junior | Aceito em 21/11 | Pronto | [PR #9](https://github.com/Gil4s/Project-Eng-Soft/pull/9) |

## 4. Tecnologias e ferramentas

### Produto

| Tecnologia | Para quê | Onde está | Decisão |
|---|---|---|---|
| Tauri v2 (Rust) | App desktop do balcão, leve e com acesso à impressora de etiquetas | `apps/desktop/src-tauri/` | ADR-003 |
| React 19, TypeScript e Vite | Telas do app do balcão e do portal do cliente | `apps/desktop/`, `apps/portal/` | ADR-001 |
| Tailwind CSS 4, shadcn/ui e Lucide | Visual, componentes e ícones | `apps/*/src/` | ADR-001 e [guia de componentes](../08-frontend/guia-de-componentes.md) |
| React Router, TanStack Query, Zod e React Hook Form | Navegação, dados do servidor, validação e formulários | `apps/desktop/` | Base do monorepo (20/11) |
| Supabase (PostgreSQL, Auth e RLS) | Banco central do app e do portal | `supabase/migrations/`, `packages/shared/` | ADR-002 |
| WhatsApp por link `wa.me` | Comprovante de abertura, orçamento e termo de garantia | `apps/desktop/src/application/whatsappMessage.ts` | ADR-004 |
| Mercado Pago, modo Sandbox | PIX (QR Code SVG) e cartão em ambiente de teste | `apps/desktop/src/features/entrega/` | ADR-005 |
| Vercel | Publicação do portal do cliente e agenda online | `https://costuraos-portal.vercel.app` (`apps/portal/`) | [Arquitetura](../05-arquitetura/arquitetura-sistema.md) |

### Qualidade e entrega

| Tecnologia | Para quê | Onde está | Decisão |
|---|---|---|---|
| Git e GitHub | Versionamento, PRs e revisão | Branches `main`, `develop`, `dev/<nome>` e `fix/<descrição>` | Reunião de 20/11 |
| npm workspaces e Node 24 | Monorepo com scripts únicos para todos | `package.json` | Base do monorepo (20/11) |
| Vitest, oxlint e Prettier | Testes, lint e formatação do TypeScript | `vitest.config.ts`, `.oxlintrc.json`, `.prettierrc.json` | Base do monorepo (20/11) |
| cargo fmt, clippy e cargo test | Formatação, lint e testes do Rust | Job `rust` do CI | Base do monorepo (20/11) |
| GitHub Actions | CI em todo PR e release com o instalador do Windows | `.github/workflows/` | Base do monorepo (20/11) |
| Atualizador do Tauri | O app instalado se atualiza sozinho a cada versão | `apps/desktop/src/infrastructure/updater.ts`, `release.yml` | Base do monorepo (20/11) |
| Hook `commit-msg` | Conventional Commits e nenhuma marca de ferramenta nos commits | `.githooks/`, `scripts/check-commit-msg.mjs` | Base do monorepo (20/11) |

### Gestão e modelagem

| Ferramenta | Para quê | Onde está | Decisão |
|---|---|---|---|
| Trello, com Kanban | Tarefas da equipe num quadro único, [CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos): Guia e cores à esquerda, miniquadros internos de Back end e Front end (Backlog e A fazer) e o fluxo compartilhado à direita, com cada card pintado inteiro com a cor do dono | Trello | Reunião de 20/11 |
| Lucidchart | Diagramas UML e DER da disciplina | `docs/entrega/img/` | Unidade II |
| Google Meet e anotações do Gemini | Reuniões e base das atas | [`atas/`](atas/) | Reunião de 20/11 |

### Ambiente de cada integrante

| Ferramenta | Para quê | Onde está | Decisão |
|---|---|---|---|
| Node 24, Git e Rust | Rodar e compilar o projeto | [`SETUP.md`](../../SETUP.md) | Base do monorepo (20/11) |
| Visual Studio Build Tools (C++) | Compilador que o Rust usa no Windows | [`SETUP.md`](../../SETUP.md) | Reunião de 20/11 |
| VS Code ou Cursor | Editor, com as extensões recomendadas em `.vscode/extensions.json` | `.vscode/` | Reunião de 20/11 |
| Assistentes de código com IA | Uso individual e opcional. Nenhum commit pode levar marca da ferramenta. | [`CONTRIBUTING.md`](../../CONTRIBUTING.md), seção 3 | Reunião de 20/11 |

## 5. Como manter este registro

1. Depois de cada reunião, crie a ata em `atas/AAAA-MM-DD-assunto.md` a partir do [modelo](atas/modelo.md).
2. Atualize a tabela da seção 2 e, se houve marco, a linha do tempo da seção 1.
3. Todo marco precisa de evidência que possa ser conferida: commit, PR, card ou documento.
4. Atualize a tabela de treinamento quando alguém concluir uma etapa.

Responsável: Guilherme, ou quem conduziu a reunião.

## 6. Pendências

- Atas de 07/11 e 14/11: aguardam os pontos tratados em cada reunião.
- Ata de 21/11.
- Instruções para integrar o editor ao Trello, combinadas em 20/11: ainda não estão no `SETUP.md`.
