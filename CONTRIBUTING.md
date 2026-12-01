# Como contribuir

Regras de trabalho da equipe do CosturaOS. Valem para todos, inclusive para quem usa ferramentas de IA para escrever código.

## 1. Fluxo de trabalho: Kanban

A equipe usa **Kanban** num **quadro único** do Trello: [CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos). Não há sprints fixas: o trabalho anda puxado pelo quadro.

**Não crie outro quadro nem outro workspace.** Tudo do projeto fica nesse quadro, e o workspace gratuito do Trello tem limite de 10 quadros.

À esquerda fica a lista de consulta **Guia e cores** (legenda da equipe, regras consolidadas, links do projeto e o card de setup). Em seguida ficam os miniquadros internos por área e o fluxo compartilhado:

| Coluna | Significa |
|---|---|
| **Back end · Backlog** | Tarefa de back end conhecida, ainda não priorizada. |
| **Back end · A fazer** | Tarefa de back end priorizada (Guilherme e Lucas). |
| **Front end · Backlog** | Tarefa de front end conhecida, ainda não priorizada. |
| **Front end · A fazer** | Tarefa de front end priorizada (Roniere, Anderson e João). |
| **Em andamento** | Alguém está trabalhando. **No máximo 2 cards por pessoa.** |
| **Em revisão** | Tem PR aberto para a `develop`. |
| **Concluído** | PR aprovado e mesclado na `develop`. |

Regras do quadro:

- **Um card, um PR.** Coloque o link do PR no card e o link do card no PR.
- Pegou um card? Coloque seu nome e mova para "Em andamento".
- Travou? Comente no card o que falta, coloque a etiqueta vermelha (bloqueado ou urgente) e avise no grupo. Não segure card parado.
- **Cada card é pintado inteiro com a cor do dono**, com a legenda na lista Guia e cores:

  | Pessoa | Cor |
  |---|---|
  | Guilherme | azul |
  | Lucas | roxo |
  | Roniere | laranja |
  | Anderson | verde |
  | João | amarelo |

- O nome do card segue `Nome · tarefa`. Back end: azul e roxo. Front end: laranja, verde e amarelo.
- As decisões de cada reunião ficam nas atas do [registro de execução](docs/09-execucao/README.md).

## 2. Branches

```
main                 ← versões lançadas (gera instalador e atualização automática)
 ├─ fix/<descrição>  ← correção urgente do que quebrou na main
 └─ develop          ← integração e testes: tudo entra aqui primeiro
     ├─ dev/guilherme
     ├─ dev/lucas
     ├─ dev/roniere
     ├─ dev/anderson
     └─ dev/joao-victor
```

- **Ninguém faz push direto na `main` nem na `develop`.** Tudo entra por Pull Request. O GitHub bloqueia o push direto.
- Cada pessoa trabalha **na sua branch** (veja o `TEAM.md`).
- **Comece o dia atualizando a sua branch** com a `develop`, para não acumular conflito:

```bash
git switch dev/seu-nome
git pull origin develop
```

- Terminou um card? Envie a branch e abra o PR **da sua branch para a `develop`**:

```bash
git push origin dev/seu-nome
gh pr create --base develop
```

- Depois do merge, continue na mesma branch: rode `git pull origin develop` e siga para o próximo card.
- **Atualize sempre com merge** (`git pull origin develop`), nunca com rebase: a sua branch está publicada no GitHub, e o rebase exigiria `--force`. O `SETUP.md` já configura o `git pull` para isso.
- **Correção urgente na `main`:** crie `fix/<descrição>` a partir da `main`, suba a versão de correção (`patch`) e abra o PR para a `main`. Depois do merge, abra um PR da `main` para a `develop`, para a correção não se perder.

O passo a passo completo, com o ciclo de um card e os problemas comuns, está no [treinamento de Git Flow](docs/09-execucao/treinamento-git-flow.md).

## 3. Commits

Padrão **Conventional Commits**, com a mensagem **em inglês**:

```
tipo(escopo): descrição curta no imperativo
```

| Tipo | Quando usar |
|---|---|
| `feat` | Funcionalidade nova |
| `fix` | Correção de bug |
| `docs` | Só documentação |
| `refactor` | Mudança de código sem mudar comportamento |
| `test` | Testes |
| `style` | Formatação |
| `build` / `ci` | Dependências, build, workflows |
| `chore` | Manutenção |

Exemplos: `feat(clientes): add phone search`, `fix(bancada): block move to em_bancada without approval`.

**Proibido marca de ferramenta.** Nenhum commit pode ter `Co-Authored-By` de IA (Claude, Copilot, Cursor, ChatGPT, Gemini…) nem linhas como "Generated with…". Co-autoria entre **pessoas da equipe** é permitida.

Essas regras são **automáticas**:

- o hook de commit (instalado no `npm install`) recusa a mensagem fora do padrão;
- o CI confere todos os commits do PR.

Se uma ferramenta acrescentar a marca, desligue a opção de co-autoria ou atribuição nas configurações dela.

## 4. Pull Requests

- **Pequenos:** um card por PR. PR gigante não é revisado.
- **Título** no padrão dos commits.
- **Preencha o template** (vem automático) e marque o checklist.
- **Para o merge, precisa de:**
  - CI verde nos três jobs (`commits`, `web` e `rust`);
  - **1 aprovação**. O Guilherme é chamado em todo PR, e o dono da área também (arquivo `.github/CODEOWNERS`).
- **Merge sempre com "Create a merge commit"**, tanto da branch pessoal para a `develop` quanto da `develop` para a `main`.
  Não use "Squash" nem "Rebase": as branches pessoais continuam existindo depois do merge, e esses dois métodos
  reescrevem os commits, que voltariam a aparecer no próximo PR da mesma pessoa.

## 5. Documentação

A documentação em `docs/` faz parte do produto. **Código e documentação andam juntos.**

### Em todo PR

Se a mudança altera algo descrito em `docs/`, **atualize o documento no mesmo PR**. O PR não é aprovado sem isso.

| Mudou… | Atualize |
|---|---|
| Regra de negócio | `docs/02-requisitos/` (RN) e o caso de uso afetado |
| Funcionalidade ou fluxo de tela | `docs/02-requisitos/` (RF) e `docs/03-modelagem-uml/01-casos-de-uso.md` |
| Banco (tabela, coluna, regra) | Migração nova em `supabase/migrations/`, `docs/04-banco-dados/` e os tipos em `packages/shared` |
| Classe de domínio | `docs/03-modelagem-uml/` (diagrama de classes) |
| Decisão técnica | `docs/05-arquitetura/decisoes-arquiteturais.md` (nova ADR) |

**Edite o texto que já existe**, no formato que já existe. Não crie arquivo novo nem formato novo para registrar uma mudança.

### A cada merge na `main` (versão consolidada)

A documentação de entrega (`docs/entrega/`) **não** muda a cada PR. Ela ganha **uma versão nova a cada merge na `main`**, sempre no mesmo formato:

1. Atualize o texto-fonte `docs/entrega/documentacao-costuraos.md` com o que mudou desde a última versão.
2. Aumente a versão na capa e acrescente uma linha no "Histórico de revisões" (ex.: 3.2 → 4.0).
3. Gere os PDFs com `python scripts/build_documentacao.py`. O script mantém o formato, a capa e a identidade visual.
4. Registre a versão no `CHANGELOG.md`.

Quem faz: o Guilherme, no PR de release. Os demais garantem que `docs/` esteja em dia nos PRs deles.

## 6. Release (develop → main)

Feito pelo Guilherme quando um conjunto de cards está pronto:

1. Na `develop`, suba a versão do app:

```bash
npm version minor -w @costuraos/desktop --no-git-tag-version
```

2. Atualize o `CHANGELOG.md` e a documentação consolidada (seção 5).
3. A equipe testa o app a partir da `develop` (`npm run dev:desktop`). Só vai para a `main` o que passou nos testes.
4. Abra o PR `develop → main` e faça o merge.
5. O workflow **Release** gera o instalador do Windows, assina a atualização e publica a versão no repositório público [Gil4s/costuraos-releases](https://github.com/Gil4s/costuraos-releases), porque o código é privado (ADR-008). Os apps já instalados avisam que há atualização e se atualizam sozinhos.

### Publicação com hora marcada (ADR-010)

Para a atualização chegar em um horário combinado, como numa demonstração:

1. Com a versão nova já na branch (ainda sem merge na `main`), gere o rascunho:

```bash
gh workflow run release.yml --ref <branch> -f rascunho=true
```

2. No mesmo dia, até 5h50 antes, marque a publicação (hora de Mossoró). Sem `horario`, publica na hora:

```bash
gh workflow run publicar-versao.yml -f versao=1.2.0 -f horario="2026-12-01 14:00"
```

3. No horário, quem abrir o app (ou clicar em **Verificar agora**) recebe a versão. A partir da versão 1.2.0, um app já aberto confere sozinho a cada cinco minutos. Versões anteriores verificam ao abrir ou pelo botão Verificar agora.
4. Depois, faça o merge normal na `main`. O Release reconhece que a versão já existe e não a gera de novo.

Para cancelar ou trocar o horário, cancele a execução em **Actions** ou rode o comando de novo: a execução nova substitui a que estava esperando.

## 7. Front end: pesquise antes de criar

Antes de construir um componente visual do zero (botão, card, fundo animado, efeito, gráfico), **procure um pronto** e adapte ao CosturaOS. O guia [`docs/08-frontend/guia-de-componentes.md`](docs/08-frontend/guia-de-componentes.md) traz:

- a lista de bibliotecas aprovadas, como instalar cada uma e a licença;
- os limites de uso: telas de operação leves, efeitos só no login e no portal, 3D só como enfeite isolado;
- o checklist de licença, compatibilidade, acessibilidade e peso;
- a tabela de componentes externos adotados, que deve ser atualizada a cada adaptação.

Componente que entra no design system passa pela revisão do João.

## 8. Segredos

- **Nunca** commite `.env`, senha, token ou chave. Use `.env.example` como modelo.
- As chaves do Supabase e a chave de assinatura das atualizações ficam nos **Secrets** do GitHub, administrados pelo Guilherme.
