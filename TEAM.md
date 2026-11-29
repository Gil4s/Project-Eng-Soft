# Equipe e divisão do trabalho

Cada pessoa tem **uma branch própria**, criada a partir da `develop`, e cuida de uma área do código. O Guilherme, como tech lead, tem acesso e revisão em **todas** as áreas e pode trabalhar em qualquer uma delas.

| Pessoa | Papel | Branch | GitHub |
|---|---|---|---|
| Guilherme Silva Aguiar | Back end · tech lead | `dev/guilherme` | @Gil4s |
| Lucas Assis da Costa Pereira | Back end | `dev/lucas` | @lucascp05 |
| Roniere Freire de Oliveira Junior | Front end · representante da oficina | `dev/roniere` | @RoniereJr |
| Anderson da Cruz Almeida | Front end | `dev/anderson` | @AndesondaCruz |
| João Victor Ferreira da Silva | Front end · UI/UX | `dev/joao-victor` | @fvferreira |

## Quem cuida de quê

### Back end

**Guilherme** — fundação, banco e entrega

- Projeto Supabase: migrações (`supabase/`), RLS, Auth e a função `consultar_os_publica` do portal (RF01, RF11, RNF04).
- Lado nativo do desktop (`apps/desktop/src-tauri/`): comandos Rust, impressão de etiqueta e atualização automática.
- CI/CD (`.github/`), releases e a versão consolidada da documentação a cada merge na `main`.
- Revisão de todos os PRs.

**Lucas** — regras de negócio

- Casos de uso em `apps/desktop/src/application/` e o acesso ao banco em `apps/desktop/src/infrastructure/`.
- Abertura de OS com número único e triagem (RN01, RN02), transições de status e histórico (RN03, RN04), cálculo do orçamento, mensagem do WhatsApp (RF10), pagamento no Sandbox do Mercado Pago (RF12, RN08) e garantia (RF13, RN06).
- Tipos de domínio em `packages/shared/` e testes unitários de cada regra.

### Front end

**Roniere** — entrada da máquina (conhece a rotina do balcão)

- Telas de login (RF01), clientes (CSU01), máquinas e histórico por número de série (CSU02).
- Abertura da OS com checklist de acessórios e triagem (CSU03, CSU04).
- Pastas: `features/login`, `features/clientes`, `features/maquinas`, `features/ordens`.

**Anderson** — fluxo na bancada

- Painel Kanban da bancada com alerta de lotação (CSU05).
- Laudo e orçamento (CSU06) e envio pelo WhatsApp (CSU07).
- Pastas: `features/bancada`, `features/orcamento`.

**João Victor** — design system, portal e saída da máquina

- Design system: Tailwind + shadcn/ui, layout e componentes base (`apps/desktop/src/components/`).
- Portal do cliente (CSU08) em `apps/portal/`.
- Entrega, pagamento e garantia (CSU09, CSU10, CSU11) em `features/entrega`.

## Regras de convivência

- Mexer fora da sua área é permitido quando necessário: avise no card do Trello e marque o dono da área no PR.
- Mudança no banco passa sempre pelo back end (Guilherme ou Lucas).
- Componente visual reaproveitável vai para `components/` e passa pelo João. Antes de criar do zero, pesquise no [guia de componentes](docs/08-frontend/guia-de-componentes.md).
- Dúvida de regra da oficina: pergunte ao Roniere.
