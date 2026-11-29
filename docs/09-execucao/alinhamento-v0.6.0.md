# Alinhamento da Equipe — Próxima Versão (`v0.6.0`)

> **Objetivo da versão:** deixar o CosturaOS Desktop com comportamento fiel de aplicativo de balcão — simples, acessível, sem rolagens desnecessárias, com Bancada enxuta em 4 colunas, abertura de serviço em modal e Agenda com Calendário Mapa de Calor + 3 Próximas Entregas.

---

## 1. Como começar (passo obrigatório para todos)

Antes de editar qualquer arquivo, atualize sua branch pessoal a partir da `develop` (sempre com **merge**, nunca com rebase):

```bash
git checkout dev/<seu-nome>
git pull origin dev/<seu-nome>
git pull origin develop
npm install
npm run check
```

Ao começar a tarefa, mova seu cartão no Trello ([CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos)) de **A fazer** para **Em andamento**. Ao abrir o PR para a `develop`, mova para **Em revisão**.

---

## 2. Divisão das atividades por integrante

Cada integrante trabalha nos arquivos da sua área ([`TEAM.md`](../../TEAM.md)), evitando conflitos de merge entre branches. **A Onda 1 (Back end — Guilherme e Lucas) já está concluída na `develop`**, liberando todas as funções, consultas e regras puras para o Front end.

| Integrante | Branch | Card no Trello | Onda / Status | Responsabilidade na `v0.6.0` |
|---|---|---|---|---|
| **Guilherme** | `dev/guilherme` | [Janela fixa e resolução mínima `1080×680`](https://trello.com/c/oFo80I44) | 1ª · **Concluído** *(release em card separado)* | Travar janela sem overscroll/faixas brancas (`index.css`, `WindowFrame.tsx`), resolução mínima `1080×680` (`tauri.conf.json`) e versão clicável na barra da janela (`DesktopTitlebar.tsx`). |
| **Lucas** | `dev/lucas` | [Consulta mensal da Agenda, mapa de calor e 3 próximas entregas](https://trello.com/c/06yCXuQa) | 1ª · **Concluído** | `agenda.gateway` mensal via `ocupacao_bancada(p_inicio, p_dias)`, `useAgendaMensal(ano, mes)`, `agenda.model.ts` (`gerarGradeMensal`, `calcularNivelCalorDia`, `selecionarProximasEntregas`, `listarEntregasAtrasadas`), modelo de 4 colunas em `bancada.model.ts` (`agruparPorColunaSimplificada`) e testes unitários. |
| **Roniere** | `dev/roniere` | [Modal Abrir Serviço e limpeza de termos técnicos](https://trello.com/c/IrZ9TO0z) | 2ª · **Pronto p/ iniciar** | Criar o modal sobreposto `AbrirServicoDialog.tsx` (reaproveitando o fluxo de abertura com triagem, checklist, etiqueta e WhatsApp), atualizar atalhos de Clientes/Máquinas e remover siglas técnicas (`RF`, `RN`, `CSU`) dos rótulos visíveis ao balconista. |
| **Anderson** | `dev/anderson` | [Bancada em 4 colunas, scroll individual e botão grande Abrir Serviço](https://trello.com/c/EPZ7GNi9) | 2ª/3ª · **Pronto p/ iniciar** | Refatorar a Bancada usando `agruparPorColunaSimplificada` e `precisaIniciarDiagnosticoParaOrcamento` (já prontos em `bancada.model.ts`): grid de **4 colunas**, zero scroll horizontal, scroll vertical independente por coluna, remover cards duplicados de lotação e destacar o botão grande `+ Abrir Serviço`. |
| **João Victor** | `dev/joao-victor` | [Barra superior limpa + Agenda Mapa de Calor e 3 Próximas Entregas](https://trello.com/c/6CPwhVoL) | 2ª/3ª · **Pronto p/ iniciar** | Limpar `AppLayout.tsx` (remover `Abrir OS`, selo `v0.x.y` duplicado e faixa de descrição no topo) e redesenhar `AgendaPage.tsx` consumindo `useAgendaMensal`, `gerarGradeMensal`, `selecionarProximasEntregas` e `listarEntregasAtrasadas` (já prontos) + modal `AgendaDiaDialog.tsx`. |

---

## 3. Detalhamento técnico por área

### Guilherme (`dev/guilherme`) — Janela fixa e resolução mínima
- **Arquivos:** `apps/desktop/src-tauri/tauri.conf.json`, `apps/desktop/src/index.css`, `apps/desktop/src/components/window/WindowFrame.tsx`, `DesktopTitlebar.tsx`.
- Travar `html`, `body` e `#root` em `height: 100%; width: 100%; overflow: hidden; overscroll-behavior: none` para impedir puxada/faixa branca acima da barra de título no WebView2.
- Definir `minWidth: 1080` e `minHeight: 680` (com abertura maximizada no Windows), garantindo legibilidade em notebooks `1366×768` e projetores `1280×720`.

### Lucas (`dev/lucas`) — Regras e dados da Agenda
- **Arquivos:** `apps/desktop/src/features/agenda/agenda.gateway.ts`, `agenda.gateway.supabase.ts`, `useAgenda.ts`, `agenda.model.ts`, `agenda.model.test.ts`.
- Usar a função `ocupacao_bancada(p_inicio, p_dias)` que já existe no Supabase (sem nova migração) para consultar todos os dias do mês selecionado.
- Criar regra pura `selecionarProximasEntregas(ordens, agora, 3)`: filtra ordens ativas com `previsao_entrega >= início do dia atual`, ordena por data/hora crescente e retorna as 3 mais próximas — qualquer nova OS cadastrada com entrega anterior assume automaticamente a frente da fila.

### Roniere (`dev/roniere`) — Modal `Abrir Serviço` e linguagem simples
- **Arquivos:** `apps/desktop/src/features/ordens/components/AbrirServicoDialog.tsx`, `OrdensPage.tsx`, `ClientesPage.tsx`, `MaquinasPage.tsx`.
- Encapsular o fluxo de abertura dentro de `Dialog` (`@base-ui/react/dialog`) com rolagem interna, fechamento por `Esc` e suporte a `clienteId`, `equipamentoId` e `previsaoDiaInicial`.
- Renomear ações de `Abrir OS` para **`Abrir Serviço`** e remover códigos acadêmicos (`(CSU01)`, `(RN01)`, `(RF06 / RN02)`) dos textos visíveis na interface.

### Anderson (`dev/anderson`) — Bancada simplificada em 4 colunas
- **Arquivos:** `apps/desktop/src/features/bancada/*`.
- Agrupar visualmente o quadro ativo em **4 colunas** (sem alterar os 8 status no banco nem no portal):
  1. **Entrada e Orçamento** (`recebida`, `diagnostico`, `aguardando_aprovacao` — tag discreta da etapa no cartão e avanço automático `recebida → diagnostico` ao abrir orçamento)
  2. **Em Conserto** (`em_bancada`)
  3. **Aguardando Peça** (`aguardando_peca`)
  4. **Pronta** (`pronta`)
- `Entregue` e `Recusada` ficam acessíveis pelo alternador discreto **`Finalizadas (N)`** na barra de filtros.
- Remover os cards duplicados de lotação (mantendo só o alerta compacto quando atingir o limite), colocar botão grande **`+ Abrir Serviço`** e aplicar scroll vertical isolado dentro de cada coluna (`flex-1 min-h-0 overflow-y-auto`).

### João Victor (`dev/joao-victor`) — Header limpo e Agenda Mapa de Calor
- **Arquivos:** `apps/desktop/src/components/layout/AppLayout.tsx`, `OperationalTopbar.css`, `apps/desktop/src/features/agenda/AgendaPage.tsx`, `AgendaDiaDialog.tsx`.
- No header: manter apenas **4 abas** (`Bancada`, `Orçamento`, `Entrega`, `Agenda`) + `Cadastros ▾` + `Ajustes`; remover `Abrir OS`, remover o selo `v0.x.y` duplicado e remover a faixa de título/descrição abaixo do header.
- Na Agenda (tela fixa 2 colunas, zero scroll externo):
  - **Esquerda (~72%):** calendário mensal grande com mapa de calor progressivo até o vermelho conforme a quantidade de pedidos/carga do dia (com contraste acessível WCAG AA e dias fechados em cinza).
  - **Direita (~28%):** painel **Próximas entregas** exibindo as **3 entregas mais próximas** em tempo real (com indicador discreto se houver atrasadas).
  - **Clique no dia:** abre o modal sobreposto `AgendaDiaDialog` com todas as demandas daquele dia e botão `+ Abrir Serviço para este dia`.

---

## 4. Ordem de integração dos PRs

1. **Onda 1:** `dev/guilherme` e `dev/lucas` → `develop`
2. **Onda 2:** `dev/roniere` → `develop`
3. **Onda 3:** `dev/anderson` e `dev/joao-victor` → `develop`
4. **Release:** após o último merge verde na `develop`, atualizar `docs/release/NOVIDADES.md` e publicar a versão **`v0.6.0`** em `Gil4s/costuraos-releases`.
