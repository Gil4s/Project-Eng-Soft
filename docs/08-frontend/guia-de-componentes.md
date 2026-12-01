# Guia de componentes do front end

Antes de criar um componente visual do zero (botão, card, fundo animado, gráfico, efeito), **pesquise se ele já existe** numa das bibliotecas abaixo e **adapte** ao CosturaOS. Este guia diz onde procurar, como trazer para o projeto e o que conferir antes de abrir o PR.

> Pesquisa feita em 20/11/2026. As bibliotecas mudam: confira a licença e as dependências na página do componente no momento de usar.

## 1. É compatível com a nossa arquitetura?

**Sim.** As telas do app do balcão são React rodando dentro do WebView do Tauri (WebView2, o mesmo motor do Chrome, no Windows). O Rust não participa da parte visual. Por isso, qualquer componente de **React + Tailwind**, **CSS puro** ou biblioteca **JavaScript** de animação funciona, tanto no `apps/desktop` quanto no `apps/portal`.

| Nossa base | O que significa para componentes externos |
|---|---|
| React 19 + TypeScript | Use a variante **TypeScript** quando houver. |
| Tailwind CSS **v4** | Componente feito para Tailwind v3 com `tailwind.config.js` precisa ter as animações (`keyframes`) levadas para o `index.css` com `@theme`/`@keyframes`. |
| Vite (não é Next.js) | Remova `"use client"` (inofensivo), e troque `next/image` por `<img>`, `next/link` pelo `Link` do react-router e `next/font` pela fonte do projeto. |
| shadcn/ui (padrão do projeto) | Muitas bibliotecas instalam pelo próprio CLI do shadcn. Exige o `components.json`, criado no card do design system (João). |
| Tauri (desktop) | Tudo roda localmente. **Não carregue nada de CDN** (fonte, imagem, script): coloque o arquivo no projeto. |
| RNF01: app desktop com menos de 50 MB de RAM | Efeitos pesados (WebGL, partículas, 3D) custam memória. Veja os limites na seção 4. |
| RNF02: portal responde em menos de 800 ms no 4G | O portal abre no celular do cliente: nada pesado no primeiro carregamento. |

## 2. Onde procurar

A ordem da tabela é a ordem de preferência: comece de cima.

| Biblioteca | O que tem de melhor | Como instalar | Dependências | Licença |
|---|---|---|---|---|
| [shadcn/ui](https://ui.shadcn.com) (oficial) | Base do design system: botão, campo, select, diálogo, tabela, toast | `npx shadcn@latest add button` | Radix ou Base UI | MIT |
| [Magic UI](https://magicui.design/docs/components/border-beam) | Efeitos sutis: border beam, shimmer button, number ticker para KPIs | CLI do shadcn, a partir da página do componente | Motion | MIT |
| [Aceternity UI](https://ui.aceternity.com/components) | Fundos, cards, heros e efeitos de destaque (200+ grátis) | Copiar o código ou CLI do shadcn | Motion, Tailwind | Grátis. **Não usar** os itens Pro, que são pagos. |
| [React Bits](https://reactbits.dev/get-started/index) | Textos animados, fundos e micro-interações; variantes JS/TS e CSS/Tailwind | `npx shadcn@latest add @react-bits/<Nome>-TS-TW` ou jsrepo | Varia: Motion, GSAP, three/ogl | MIT + Commons Clause: pode usar no app, não pode revender o componente |
| [Skiper UI](https://skiper-ui.com/components) | Componentes "fora do comum" para shadcn/ui | CLI do shadcn | Motion | Tem grátis e pagos. **Só os grátis.** |
| [shadcn.io](https://www.shadcn.io/background/sparkles) | Fundos animados (ex.: sparkles em WebGL2, sem dependência) | Pela página do componente | Base UI; alguns usam WebGL | Projeto independente, **não é** o shadcn/ui oficial. Confira a licença. |
| [Vengeance UI](https://www.vengenceui.com/docs/components-overview) | Componentes animados para telas de destaque | Pela página do componente | Motion, Tailwind | MIT (repositório Ashutoshx7/VengeanceUI) |
| [Bklit UI](https://bklit.com/docs/components/funnel-chart) | **Gráficos** animados: funil, barras, linhas | `npx shadcn@latest add @bklit/funnel-chart` | d3 | Confira na página |
| [Uiverse](https://uiverse.io/) | Botões, loaders, checkboxes, toggles e inputs da comunidade | Copiar (HTML/CSS, Tailwind ou React) | Nenhuma | Livre para uso pessoal e comercial (MIT no repositório) |
| [OriginKit](https://www.originkit.dev/?cat=button%2Canimation) | Botões e animações | Copiar o código | Varia | Grátis, segundo o site. Confira por componente. |
| [Anime.js](https://animejs.com/) | Biblioteca de animação por código: sequências e linhas do tempo | `npm i animejs -w @costuraos/desktop` | Nenhuma | MIT |
| [Three.js](https://threejs.org) + [React Three Fiber](https://r3f.docs.pmnd.rs) | 3D e WebGL | `npm i three @react-three/fiber -w <app>` | WebGL | MIT |

### Por tipo de necessidade

| Preciso de… | Procure primeiro em |
|---|---|
| Botão, campo, select, modal, tabela, toast | shadcn/ui (já é o padrão do projeto) |
| Feedback visual: loader, check animado, toggle | Uiverse, OriginKit, Magic UI |
| Destaque de número ou status (KPI da bancada) | Magic UI (number ticker), Bklit UI |
| Gráfico (OS por status, prazo, faturamento) | Bklit UI |
| Fundo ou efeito da tela de login e do portal | Aceternity, shadcn.io, React Bits, Skiper (grátis) |
| Texto animado | React Bits, Vengeance UI |
| Animação controlada por código | **Motion** primeiro (já é dependência das bibliotecas acima); Anime.js quando precisar de linha do tempo |
| 3D | Three.js + React Three Fiber, só nos casos da seção 4 |

## 3. Como trazer um componente para o projeto

1. **Procure no projeto primeiro.** O que já está em `apps/desktop/src/components/` não se cria de novo.
2. **Pesquise no catálogo acima** e escolha **um** componente. Não misture três bibliotecas para resolver uma coisa.
3. **Confira antes de instalar** (o checklist da seção 5).
4. **Instale:**
   - Com CLI do shadcn, rode o comando dentro do app (`cd apps/desktop` ou `cd apps/portal`).
   - Sem CLI, copie para `src/components/<categoria>/NomeDoComponente.tsx`. As categorias são `ui`, `efeitos`, `fundos` e `graficos`.
   - Precisou de dependência nova? Instale com `npm i <pacote> -w @costuraos/desktop` e justifique no PR.
5. **Adapte ao CosturaOS:**
   - **Cores:** use as do tema (`navy`, `green`, `green-text`, `paper`, `ink`, em `src/index.css`), nunca as do exemplo.
   - **Textos:** em português.
   - **Código:** TypeScript estrito e o `cn()` de `@/lib/utils`. Remova o que não usar, como variantes e props extras.
   - **Movimento:** respeite `prefers-reduced-motion`. Com o Motion, use `useReducedMotion()`.
6. **Registre a origem** no topo do arquivo:

   ```tsx
   // Origem: Magic UI — Border Beam (https://magicui.design/docs/components/border-beam), MIT.
   // Adaptado: cores do tema, textos em PT-BR, sem a variante "reverse".
   ```

   E acrescente uma linha na tabela da seção 6.
7. **Abra o PR** com um print ou GIF de antes e depois. O João, dono do design system, é chamado para revisar.

## 4. Onde usar efeitos no CosturaOS

O app do balcão é **ferramenta de trabalho**: o atendente usa o dia todo, num computador simples. O portal é a **vitrine** para o cliente, no celular.

| Lugar | Pode | Evite |
|---|---|---|
| Telas de operação (clientes, OS, bancada, orçamento, entrega) | Transições curtas (até ~250 ms), loaders, toasts, destaque de status, gráficos leves | Animação em loop, fundo animado, partículas, 3D, qualquer coisa que atrase o clique |
| Tela de login do app | Um fundo animado leve | WebGL pesado |
| Portal do cliente | Linha do tempo do status animada, um efeito de destaque | Biblioteca pesada no primeiro carregamento. Efeito decorativo entra **depois** do conteúdo (`React.lazy`). |
| 3D (Three.js) | Só como enfeite isolado, carregado sob demanda, com alternativa estática | Telas de operação, sempre |

Antes de aprovar um efeito pesado, abra o app com ele e confira a memória no Gerenciador de Tarefas: o processo do CosturaOS precisa ficar abaixo dos 50 MB do RNF01.

## 5. Checklist antes de usar

- [ ] **Licença** permite usar no projeto (MIT, Apache, "grátis para uso comercial"). Não use item pago, Pro ou sem licença clara.
- [ ] **React 19 + Tailwind v4.** Se for v3, converta as animações para o `index.css`.
- [ ] **Sem dependência de Next.js**, ou com a troca feita (seção 1).
- [ ] **Dependências novas** justificadas no PR. Prefira o que já temos: Motion, Lucide e Tailwind.
- [ ] **Funciona sem internet**, sem CDN.
- [ ] **Acessível:** contraste, foco visível no teclado, `aria-label` em botão só com ícone, `prefers-reduced-motion`.
- [ ] **Leve:** dentro dos limites da seção 4.
- [ ] **Origem registrada** no arquivo e na tabela abaixo.

## 6. Componentes externos adotados

Toda adaptação entra aqui, para sabermos de onde veio cada peça.

| Componente no projeto | Origem | Licença | Adaptado por | PR |
|---|---|---|---|---|
| `apps/desktop/src/components/ui/button.tsx` | [shadcn/ui — Button](https://ui.shadcn.com/docs/components/button) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/input.tsx` | [shadcn/ui — Input](https://ui.shadcn.com/docs/components/input) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/label.tsx` | [shadcn/ui — Label](https://ui.shadcn.com/docs/components/label) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/textarea.tsx` | [shadcn/ui — Textarea](https://ui.shadcn.com/docs/components/textarea) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/select.tsx` | [shadcn/ui — Select](https://ui.shadcn.com/docs/components/select) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/table.tsx` | [shadcn/ui — Table](https://ui.shadcn.com/docs/components/table) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/dialog.tsx` | [shadcn/ui — Dialog](https://ui.shadcn.com/docs/components/dialog) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/sonner.tsx` | [shadcn/ui — Sonner](https://ui.shadcn.com/docs/components/sonner) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/badge.tsx` | [shadcn/ui — Badge](https://ui.shadcn.com/docs/components/badge) | MIT | João Victor | Design system (#43) |
| `apps/desktop/src/components/ui/card.tsx` | [shadcn/ui — Card](https://ui.shadcn.com/docs/components/card) | MIT | João Victor | Design system (#43) |

## 7. Como as telas falam com o banco

Toda tela usa o cliente único de `apps/desktop/src/infrastructure/supabase.ts` (no portal, o equivalente do próprio app) e os tipos de `@costuraos/shared`. Para buscar e gravar, use o React Query, que já está no `App.tsx`. As regras de negócio ficam no banco, então a tela não precisa repetir:

| Precisa de | Como fazer |
|---|---|
| Lista de serviços na abertura de OS | `supabase.from('servicos').select('*').eq('ativo', true)` (tipo `Servico`) |
| Abrir pedido com orçamento aprovado | Use a RPC `abrir_pedido_aprovado`. A ordem, os itens, a conferência de acessórios e o histórico são gravados juntos. A duração vem do catálogo (RN02). |
| Sugerir a previsão de entrega | `supabase.rpc('sugerir_dia_bancada', { p_duracao_min })` |
| Agenda da bancada por dia | `supabase.rpc('ocupacao_bancada')` (tipo `OcupacaoBancadaDia`) |
| Aviso de oficina lotada | `supabase.rpc('lotacao_oficina')` (tipo `LotacaoOficina`) |
| Tela que se atualiza sozinha | `supabase.channel('nome').on('postgres_changes', { event: '*', schema: 'public', table: 'ordens_servico' }, () => refetch()).subscribe()` |
| Consulta do portal | `supabase.rpc('consultar_os_publica', { p_numero_os, p_ultimos4 })` |

Para ter dados na tela, entre com o login de teste. Sem login, o banco não devolve nada (RLS). Os dados de demonstração (OS de 9001 a 9009) já estão no banco.


## 8. Operação do balcão

- **Bancada** fica aberta enquanto o operador consulta **Clientes**, **Máquinas**, **Pedidos**, **Histórico**, **Agenda**, **Serviços** ou **Ajustes**. O calendário redondo central abre a agenda e sinaliza a chegada de um pedido com uma animação que respeita a preferência por movimento reduzido.
- Em **Abrir Serviço**, o operador pode fazer os dois cadastros sem perder o formulário. A máquina tem uma descrição opcional com indicação para o número de série. Marcar que a máquina veio com acessórios habilita a descrição dos itens.
- A duração é cadastrada em **Serviços**. Um dia equivale à jornada definida no funcionamento da oficina em **Ajustes**, onde também fica o acesso da equipe. A sugestão de entrega procura jornadas de trabalho com espaço e o calendário distribui os serviços longos pelos dias de funcionamento.
- O operador confirma o orçamento na abertura e o pedido entra em **Em Conserto**. Quem ainda tem pedidos nas etapas anteriores pode concluir o orçamento pelo detalhe em **Pedidos**.
- Ao mover um pedido para **Pronta**, o operador pode copiar uma mensagem com o cliente, o serviço e o dia da conclusão. A retirada, o pagamento e a garantia são acessados pelo pedido.
- **Pedidos** e **Histórico** listam os serviços por pedido e mostram o orçamento, o valor cobrado ou o pagamento recebido conforme a situação. Selecionar um pedido abre o detalhe com peças, serviços, desconto, pagamentos e movimentações. O número nos cartões da **Bancada** abre o detalhe. Em **Pedidos** e **Histórico**, clicar no número copia a OS e clicar no restante do cartão abre o detalhe. A miniatura e o calendário exibem a data de entrada. O Histórico abre com os pedidos finalizados e permite mostrar todos pelo filtro. A tabela de **Máquinas** concentra dados do equipamento. O proprietário permanece disponível no cadastro e no histórico da máquina.
- No detalhe de **Pedidos**, descrições longas rolam dentro do próprio campo. Os itens de orçamento, pagamentos e movimentações ficam em seções expansíveis.
- No desktop Windows, o calendário da **Agenda** começa na barra da janela. As barras laterais acompanham o contorno do calendário. O link **Bancada** continua no menu.
- **Ajustes** abre em uma janela compacta. Nos cadastros abertos sobre outro painel, o fundo escurece, a janela recebe contorno e sombra e o botão de fechar usa um círculo vermelho discreto.
- No cartão de **Novidades**, a identificação da versão e o botão **Entendi** permanecem visíveis. A rolagem fica nas notas da versão atual e no histórico.
- O cadastro de **Máquinas** oferece 14 tipos, incluindo industrial zigue-zague, transporte duplo ou triplo, caseadeira, botoneira, travete, ponto invisível e quilting.
