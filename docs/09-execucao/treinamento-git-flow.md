# Treinamento: Git Flow da equipe

Material do treinamento apresentado na reunião de [20/11/2026](atas/2026-11-20-alinhamento-implementacao.md). Explica as branches, o caminho de um card do Trello até a `main` e o que fazer quando algo dá errado.

As regras oficiais ficam no [`CONTRIBUTING.md`](../../CONTRIBUTING.md). Este material ensina a aplicá-las.

## 1. O fluxo

```mermaid
flowchart TB
    main["main: versões lançadas"]
    fix["fix/descrição: correção urgente"]
    develop["develop: integração e testes"]
    G["dev/guilherme"]
    L["dev/lucas"]
    R["dev/roniere"]
    A["dev/anderson"]
    J["dev/joao-victor"]

    main -->|"falha na versão lançada"| fix
    fix -->|"PR"| main
    develop -->|"PR de release, depois dos testes"| main
    main -.->|"PR que leva a correção de volta"| develop
    G & L & R & A & J -->|"PR do card"| develop
    develop -.->|"git pull origin develop"| G & L & R & A & J
```

| Branch | Para quê | Quem mexe | Como o código entra |
|---|---|---|---|
| `main` | Versões lançadas. Cada merge gera o instalador e a atualização automática. | Ninguém direto | PR da `develop` (release) ou de uma `fix/<descrição>` |
| `develop` | Integração. É onde a equipe testa o conjunto. | Ninguém direto | PR das branches pessoais |
| `dev/<nome>` | Trabalho do dia a dia de cada integrante | O dono | Commits do dono |
| `fix/<descrição>` | Correção urgente do que quebrou na `main` | Quem pegou a correção, com o Guilherme | Sai da `main` e volta para a `main` por PR |

A `main` e a `develop` são protegidas. O GitHub recusa push direto e, para o merge, exige 1 aprovação e os três checks do CI (`commits`, `web` e `rust`).

## 2. Antes de começar (uma vez)

1. Aceite o convite do repositório no GitHub. Ele chega por e-mail e vale por 7 dias.
2. Prepare a máquina pelo [`SETUP.md`](../../SETUP.md) e confira com `npm run doctor`.
3. Entre na sua branch:

```bash
git switch dev/seu-nome
```

O `npm install` já ativa o hook que confere as mensagens de commit.

## 3. O ciclo de um card

| Passo | No Trello | No Git |
|---|---|---|
| 1 | Pegue um card de "A fazer" no quadro da sua área e mova para "Em andamento". No máximo 2 por pessoa. | `git switch dev/seu-nome` e `git pull origin develop` |
| 2 | — | Programe em commits pequenos: `git add .` e `git commit -m "feat(clientes): add phone search"` |
| 3 | — | Antes de enviar, rode `npm run check` (tipos, lint, testes e formatação) |
| 4 | Mova o card para "Em revisão" e cole o link do PR no card | `git push origin dev/seu-nome` e `gh pr create --base develop` |
| 5 | — | O CI roda, e o Guilherme e o dono da área revisam. Se pedirem ajuste, corrija, faça o commit e envie de novo. |
| 6 | Depois do merge, mova o card para "Concluído" | `git pull origin develop` e siga para o próximo card |

## 4. Testes na `develop` e release

Depois que um conjunto de cards entra na `develop`, a equipe testa o app a partir dela:

```bash
git switch develop
git pull origin develop
npm install
npm run dev:desktop
```

Se os testes passarem, o Guilherme abre o PR `develop → main`, o release descrito no `CONTRIBUTING.md`, seção 6. O merge gera o instalador, e os apps já instalados se atualizam sozinhos.

## 5. Correção urgente na `main` (fix)

Quando algo quebra na versão lançada, a correção não espera o próximo release:

```bash
git switch main
git pull origin main
git switch -c fix/descricao-curta
# corrija e faça o commit: fix(escopo): descrição
npm version patch -w @costuraos/desktop --no-git-tag-version
git commit -am "build(desktop): bump the patch version"
git push origin fix/descricao-curta
gh pr create --base main
```

A versão de correção (`patch`) é obrigatória: sem ela, o workflow de release não gera um instalador novo.

Depois do merge na `main`, leve a correção de volta para a `develop`, para que ela não se perca no próximo release:

```bash
gh pr create --base develop --head main --title "chore: sync main into develop"
```

## 6. Atualizar a sua branch: merge, e não rebase

Na reunião, o rebase foi citado como forma de sincronizar. A regra adotada é o merge, com `git pull origin develop`:

- as branches pessoais ficam publicadas no GitHub. O rebase reescreve os commits e obriga a enviar com `--force`, o que apaga trabalho com facilidade;
- os PRs entram com "Create a merge commit". Com rebase, commits já mesclados voltariam a aparecer no PR seguinte.

O `SETUP.md` configura `pull.rebase false`, para o `git pull` fazer merge sem perguntar.

## 7. Problemas comuns

| Situação | O que fazer |
|---|---|
| O commit foi recusado | Leia a mensagem do hook. O título precisa seguir `tipo(escopo): descrição` e não pode ter marca de ferramenta de IA. Corrija e faça o commit de novo. |
| Conflito no `git pull origin develop` | Abra os arquivos marcados, escolha o trecho certo e rode `git add` e `git commit`. Na dúvida, chame o dono da área. |
| CI vermelho no PR | Abra o job que falhou, rode `npm run check` na sua máquina, corrija e envie de novo. |
| Commitei na branch errada | Não envie. Chame o Guilherme antes de mexer no histórico. |
| O push para a `develop` ou a `main` foi recusado | É o esperado: essas branches só recebem PR. Envie para `dev/seu-nome`. |

## 8. Quem já concluiu o treinamento

A situação de cada integrante fica no [registro de execução](README.md), seção 3.
