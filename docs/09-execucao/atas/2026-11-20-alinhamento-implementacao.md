# Ata — Alinhamento da implementação

| Campo | Registro |
|---|---|
| **Data** | 20/11/2026 (sexta-feira), 16h55 |
| **Local** | Google Meet |
| **Tipo** | Reunião extra de alinhamento |
| **Participantes** | Guilherme Silva Aguiar, Lucas Assis da Costa Pereira, João Victor Ferreira da Silva, Anderson da Cruz Almeida, Roniere Freire de Oliveira Junior |
| **Condução** | Guilherme Silva Aguiar |
| **Fonte** | Anotações automáticas do Gemini, revisadas. Os nomes foram corrigidos, e os assuntos de fora do projeto não foram registrados. |

## Pauta

1. Metodologia e quadro de tarefas.
2. Fluxo de branches (Git Flow).
3. Testes e correções na `main`.
4. Revisão das entregas e reuniões.
5. Repositório e divisão da equipe.
6. Ferramentas e ambiente de desenvolvimento.

## Discussão

### 1. Metodologia e quadro de tarefas

Guilherme perguntou à equipe sobre a familiaridade com metodologias ágeis. Lucas sugeriu o Trello, por ser simples e prático. A equipe adotou o Trello no formato Kanban, como previsto no planejamento do projeto.

### 2. Git Flow

Guilherme apresentou o fluxo de branches:

- da `main` sai a `develop`;
- da `develop` sai uma branch para cada integrante;
- cada um trabalha isolado na sua branch e a mantém sincronizada com a `develop`.

O objetivo é manter o repositório organizado, no padrão usado no mercado.

Na reunião, a sincronização foi descrita com rebase. Ao configurar o repositório, no mesmo dia, ficou definido que cada um atualiza a sua branch com `git pull origin develop`, que faz merge. Motivo: as branches pessoais ficam publicadas no GitHub, e o rebase exigiria `--force` ao enviar. Detalhes no [treinamento](../treinamento-git-flow.md), seção 6.

### 3. Testes e correções na `main`

Os testes acontecem na `develop`, depois que as tarefas individuais são integradas a ela. O que for aprovado na `develop` vai para a `main`.

Uma falha na versão lançada (na `main`) é corrigida numa branch `fix` própria, sem redistribuir tarefas para toda a equipe.

### 4. Revisão das entregas e reuniões

Quem conclui uma tarefa move o card para a coluna de revisão do Trello, o que corresponde a entregar na `develop`.

Guilherme propôs uma reunião diária às 17h a partir de 21/11, para validar as entregas individuais e adiantar a apresentação do projeto prevista para terça-feira (24/11). Todos concordaram com o horário e com a dinâmica de revisão.

### 5. Repositório e divisão da equipe

Guilherme prepara o repositório para a implementação e convida os colaboradores. A equipe se divide em duas frentes:

- **back end:** Guilherme e Lucas;
- **front end:** Anderson, João Victor e Roniere.

Com cada frente em pastas próprias do código, o trabalho em paralelo, inclusive com assistentes de código, não gera conflito.

### 6. Ferramentas e ambiente

- Foram citados assistentes de código com IA: Antigravity, Codex, ChatGPT, Gemini e Claude. Guilherme recomendou as versões desktop e a integração com o Trello pelo protocolo MCP.
- João Victor usa o plano estudantil do Gemini e pediu orientação sobre a instalação do ambiente e dos plugins.
- Guilherme orientou a instalação do Visual Studio com as ferramentas de C++, exigidas para compilar a parte em Rust no Windows.
- Lucas e João Victor compartilharam a tela e testaram a instalação das extensões no editor.

## Decisões

| # | Decisão | Onde ficou registrada |
|---|---|---|
| D1 | Trello com Kanban para gerenciar as tarefas | `CONTRIBUTING.md`, seção 1 |
| D2 | Git Flow: `main`, `develop` e uma branch por integrante | `CONTRIBUTING.md`, seção 2, e o [treinamento](../treinamento-git-flow.md) |
| D3 | Testes na `develop` antes da `main`, e correção urgente em branch `fix` a partir da `main` | `CONTRIBUTING.md`, seções 2 e 6 |
| D4 | Tarefa concluída vai para a revisão no Trello, com PR aberto para a `develop` | `CONTRIBUTING.md`, seção 1 |
| D5 | Back end: Guilherme e Lucas. Front end: Anderson, João Victor e Roniere | `TEAM.md` |

## Próximos passos

| Responsável | Ação | Situação ao fim de 20/11 |
|---|---|---|
| Guilherme | Criar as atividades no Trello e as diretrizes de trabalho no repositório | Feito. Quadros Comece aqui, Back end e Front end; `SETUP.md`, `CONTRIBUTING.md` e `TEAM.md` ([PR #1](https://github.com/Gil4s/Project-Eng-Soft/pull/1)) |
| Guilherme | Preparar o repositório e convidar a equipe | Feito. Monorepo, branches pessoais, proteção da `main` e da `develop`, convites aos quatro integrantes |
| Lucas, João Victor, Anderson e Roniere | Instalar o ambiente pelo `SETUP.md`, o editor e a integração com o Trello | Em andamento |
| Todos | Reunião de acompanhamento em 21/11, às 17h | Agendada |
