# CosturaOS — Sistema de Ordens de Serviço para Oficina de Máquinas de Costura e Bordar

> **Universidade Federal Rural do Semi-Árido (UFERSA)** · Centro Multidisciplinar Pau dos Ferros (CMPF)  
> **Disciplina:** PEX0162 — Engenharia de Software (2026.2) · **Docente:** Profa. Huliane Medeiros da Silva  
> **Versão atual:** `v1.4.0` · **Documentação consolidada:** `v4.6`

---

## 1. Objetivo do Sistema

O **CosturaOS** é uma solução de gestão de ordens de serviço desenvolvida para uma oficina real especializada no **conserto e manutenção de máquinas de costura (domésticas, industriais, overlocks, galoneiras) e máquinas de bordar computadorizadas**.

O sistema integra um **aplicativo desktop leve para o balcão** (Tauri v2 / Rust + React) e um **portal web responsivo para o celular do cliente** (Vercel), ambos conectados ao mesmo banco PostgreSQL em nuvem (Supabase) com atualização em tempo real, cobrindo o ciclo completo de entrada, diagnóstico, orçamento, fila de bancada, agenda de capacidade, entrega e garantia legal de 90 dias.

---

## 2. Descrição do Problema

Na oficina real (pertencente à família de um integrante da equipe), todo o controle operacional era feito em papel — talão de recibo, caderno e etiqueta de fita crepe colada na carcaça da máquina — gerando cinco gargalos recorrentes:

| Problema observado na oficina | Impacto operacional | Solução no CosturaOS |
|---|---|---|
| **Acessórios sem registro** | Pedais, cabos, calcadores e bastidores são separados nos testes e viram disputa na devolução. | Registro obrigatório de acessórios na abertura e conferência mútua na devolução (`RN01`). |
| **Bancada superlotada** | A oficina recebe máquinas além do espaço físico e da capacidade diária de horas. | Painel de bancada e agenda mapa de calor com alertas configuráveis de máquinas e minutos/dia (`RN05`). |
| **Fila única sem triagem** | Um ajuste rápido (~40 min) fica preso atrás de um conserto complexo (~4 h). | Catálogo de serviços configurável com triagem obrigatória de tempo e sugestão de data (`RN02`, `ADR-006`). |
| **Interrupções constantes no balcão** | Clientes ligam ou comparecem apenas para perguntar se a máquina ficou pronta. | Portal web público no celular (sem login) + comprovante e aviso de retirada para WhatsApp (`RF10`, `RF11`). |
| **Ausência de histórico técnico** | Retornos chegam sem registro do que já foi consertado ou trocado anteriormente. | Cadastro estruturado de máquinas com histórico de OS e peças pelo número de série + termo de garantia de 90 dias (`RF13`, `RF14`). |

---

## 3. Principais Funcionalidades

### Aplicativo Desktop de Balcão (`apps/desktop` — Windows / Tauri v2)
- **Acesso seguro da equipe (`RF01`, `ADR-009`):** login com e-mail e senha; cadastro de novos operadores com código de convite validado no banco (hash SHA-256 + rate limit por IP) e confirmação por código OTP de 6 dígitos enviado por e-mail.
- **Clientes e Máquinas (`RF02`, `RF03`, `RF14`):** cadastro, edição e busca tolerante a pontuação; suporte a **14 tipos de máquinas** de costura e bordar com histórico completo de manutenções pelo número de série.
- **Abertura de Serviço com Catálogo, Acessórios e Etiqueta (`RF04`–`RF06`):** modal sobreposto com geração sequencial única (`OS-AAAA-XXXX`), escolha de serviço do catálogo (triagem Rápido ~40 min / Complexo ~4 h), sugestão automática de entrega pela capacidade, registro de acessórios, aprovação do orçamento na abertura, gravação atômica por RPC, **etiqueta térmica 58/80 mm em Rust** e comprovante para WhatsApp (`wa.me`).
- **Bancada Simplificada com Arraste (`RF07`, `RF08`):** quadro em **4 colunas operacionais** (*Entrada e Orçamento*, *Em Conserto*, *Aguardando Peça* e *Pronta*) que preserva os 8 estados internos auditados em `historico_status`, com movimentação por **clique ou arraste (*drag-and-drop*)** validando transições permitidas e mensagem de retirada pronta para copiar ao marcar como *Pronta*.
- **Pedidos, Orçamento e Histórico (`RF09`):** laudo técnico, discriminação de serviços e peças com cálculo exato em centavos e desconto, calendário mensal no detalhe, valores por pedido, movimentações e filtro de finalizadas.
- **Agenda em Calendário Mapa de Calor e Catálogo (`RF08`, `CSU12`):** ocupação diária e multidia configurável em minutos, horas ou dias de trabalho, intensidade visual progressiva por carga, painel ao vivo das **3 próximas entregas** e atualização em tempo real (`Supabase Realtime`).
- **Entrega, Pagamento e Garantia de 90 dias (`RF12`, `RF13`):** conferência obrigatória dos acessórios na retirada, registro de pagamento em dinheiro ou simulação de PIX (QR Code) / cartão e emissão do **Termo de Garantia legal de 90 dias** (CDC, art. 26, II).
- **Atualização Automática e Simulador de Demonstração (`ADR-008`, `ADR-010`, `ADR-011`):** instalador NSIS personalizado em português, verificação de assinatura criptográfica **Ed25519**, painel de novidades/histórico offline e botão temporário **Simulador** (com trava no banco) para recriar o cenário completo de apresentação.

### Portal Público Web e Agenda Online (`apps/portal` — Vercel)
- **Acompanhamento de OS sem login (`RF11`, `RN07`, `RNF04`):** consulta pelo celular com `Número da OS + 4 últimos dígitos do celular`, limite de 5 tentativas inválidas por IP a cada 15 minutos, resposta genérica em caso de erro e zero exposição de dados pessoais (sem nome, telefone ou endereço).
- **Agenda Online pública e fila da equipe:** visitantes consultam quais dias estão livres ou lotados (sem expor clientes/OS); operários autorizados acompanham a fila da oficina em tempo real pelo celular e podem gerenciar conta com convite + OTP.

---

## 4. Tecnologias Utilizadas

- **Frontend (Desktop e Portal):** React 19, TypeScript (`strict: true`), Vite 8, Tailwind CSS 4, shadcn/ui, Lucide, React Router, TanStack Query, React Hook Form, Zod e Sonner.
- **Desktop Nativo:** Tauri v2 (Rust), janela personalizada para Windows, comandos nativos de etiqueta térmica (`etiqueta.rs`), instalador NSIS e atualizador assinado com Ed25519.
- **Backend, Banco e Segurança:** Supabase (PostgreSQL 15+, 11 migrações SQL, Row Level Security com `eh_operador()`, Triggers, RPCs `SECURITY DEFINER`, Auth com SMTP customizado OTP e Realtime).
- **Hospedagem e Distribuição:** Vercel (`costuraos-portal.vercel.app`) e repositório público de releases [Gil4s/costuraos-releases](https://github.com/Gil4s/costuraos-releases).
- **Testes, Qualidade e CI/CD:** Vitest, Testing Library, oxlint, Prettier, `cargo fmt`, `cargo clippy` (`-D warnings`), `cargo test`, GitHub Actions (`ci.yml`, `release.yml`, `publicar-versao.yml`) e hooks locais de Conventional Commits.
- **Gestão e Modelagem:** Kanban no Trello ([CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos)), Lucidchart (UML e DER) e PlantUML/Mermaid.

---

## 5. Estrutura do Projeto

O repositório segue um monorepo npm organizado em camadas (**Clean Architecture simplificada**), com código-fonte separado por aplicação em `src/` e documentação completa de engenharia em `docs/`:

```text
Project-Eng-Soft/
├── apps/
│   ├── desktop/                 # Aplicativo desktop do balcão (Tauri v2 + React)
│   │   ├── src/                 # Código-fonte: application/, components/, features/, infrastructure/, lib/
│   │   └── src-tauri/src/       # Código Rust nativo: lib.rs, main.rs, etiqueta.rs
│   └── portal/                  # Portal do cliente e Agenda Online (Vercel)
│       └── src/                 # Código-fonte: application/, components/, infrastructure/, lib/
├── packages/
│   └── shared/src/domain/       # Entidades puras e enumerações compartilhadas
├── supabase/
│   ├── migrations/              # 11 migrações SQL incrementais (schema, RLS, RPCs, Realtime)
│   └── seed/                    # Cenário fictício reproduzível (demo.sql / remover-demo.sql)
├── docs/
│   ├── 01-visao-escopo/         # Visão do produto, problema e fronteiras do escopo
│   ├── 02-requisitos/           # RF01–RF14, RNF01–RNF06 e RN01–RN08
│   ├── 03-modelagem-uml/        # Casos de Uso, Classes, Estados, Sequência e DER (.puml e .md)
│   ├── 04-banco-dados/          # schema.sql, dicionario-de-dados.md e template OTP
│   ├── 05-arquitetura/          # Arquitetura Mínima e 11 ADRs (ADR-001 a ADR-011)
│   ├── 06-metodologia-cronograma/ # Backlog (histórias de usuário), cronograma Kanban e papéis
│   ├── 08-frontend/             # Guia de componentes reutilizáveis e limites de desempenho
│   ├── 09-execucao/             # Linha do tempo, atas, treinamento Git Flow e roteiro de demo
│   ├── entrega/                 # Documentação consolidada oficial v4.6 (DOCX, PDF e 5 separados)
│   └── release/                 # Notas das versões (NOVIDADES.md)
├── scripts/                     # Build da documentação, validação de commits/ambiente e releases
└── .github/workflows/           # Pipelines CI (commits, web, rust) e CD (release / publicação agendada)
```

### Documentos Principais para Avaliação
- **Arquitetura Mínima (tecnologias, pastas, fluxo e componentes):** [`docs/05-arquitetura/arquitetura-sistema.md`](docs/05-arquitetura/arquitetura-sistema.md)
- **Decisões Arquiteturais (ADR-001 a ADR-011):** [`docs/05-arquitetura/decisoes-arquiteturais.md`](docs/05-arquitetura/decisoes-arquiteturais.md)
- **Backlog Atualizado (Histórias de Usuário, Priorização e Status):** [`docs/06-metodologia-cronograma/backlog.md`](docs/06-metodologia-cronograma/backlog.md)
- **Documentação Consolidada Oficial (`v4.6` — PDF):** [`docs/entrega/CosturaOS_Documentacao_Engenharia_Software.pdf`](docs/entrega/CosturaOS_Documentacao_Engenharia_Software.pdf)
- **Roteiro de Demonstração ao Vivo (`v1.4.0`):** [`docs/09-execucao/roteiro-demonstracao.md`](docs/09-execucao/roteiro-demonstracao.md)
- **Registro de Execução e Histórico:** [`docs/09-execucao/README.md`](docs/09-execucao/README.md) · [`CHANGELOG.md`](CHANGELOG.md)

---

## 6. Instruções de Execução

### Pré-requisitos
- **Node.js 24** (ver `.nvmrc`) e **npm**
- **Rust (stable)** e **Visual Studio Build Tools (C++)** no Windows — necessários apenas para compilar o executável Tauri; para rodar apenas o front-end web e os testes, basta Node.js.
- Guia detalhado de ambiente: [`SETUP.md`](SETUP.md).

### Passo a passo local
1. **Instale as dependências e valide o ambiente:**
   ```bash
   npm install
   npm run doctor
   ```
2. **Configure as variáveis de ambiente** (copie os arquivos `.env.example` para `.env` em `apps/desktop/` e `apps/portal/` e informe `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` do projeto Supabase; nunca commite `.env`).
3. **Execute as aplicações em modo de desenvolvimento:**
   ```bash
   # Interface web do aplicativo de balcão (Vite)
   npm run dev:desktop

   # Aplicativo desktop nativo no Windows (Tauri v2 + Rust)
   npm run tauri -w @costuraos/desktop -- dev

   # Portal público do cliente e agenda online
   npm run dev:portal
   ```
4. **Execute a bateria completa de verificação (tipagem, lint, testes, formatação e build):**
   ```bash
   npm run check
   npm run build

   # Testes e lint nativos em Rust
   cd apps/desktop/src-tauri && cargo fmt --check && cargo clippy --all-targets -- -D warnings && cargo test
   ```

---

## 7. Link do Protótipo e Aplicação Navegável

Além dos diagramas UML/DER de modelagem, o projeto disponibiliza **aplicações funcionais navegáveis em produção**:

- **Portal Web e Agenda Online (navegável no navegador sem login):** [https://costuraos-portal.vercel.app](https://costuraos-portal.vercel.app)
  - *Teste rápido na aba **Acompanhar**:* informe o número da OS **`OS-2026-9001`** e os 4 últimos dígitos do celular **`1234`** (cenário de demonstração — exibe máquina, status *Pronta* e laudo sem expor dados pessoais).
  - *Teste rápido na aba **Agenda**:* visualize a disponibilidade pública da oficina nos próximos dias úteis sem necessidade de conta.
- **Aplicativo Desktop Windows (`v1.4.0` — instalador assinado Ed25519):** [https://github.com/Gil4s/costuraos-releases/releases/latest](https://github.com/Gil4s/costuraos-releases/releases/latest)
- **Modelagem visual (Casos de Uso, Classes e DER):** [`docs/entrega/img/`](docs/entrega/img/) e [`docs/entrega/separados/`](docs/entrega/separados/).

---

## 8. Integrantes da Equipe

| Integrante | Papel | Principais Responsabilidades |
|---|---|---|
| **Guilherme Silva Aguiar** | Back end · Tech Lead e Arquiteto | Arquitetura, Supabase (migrações, RLS, RPCs, Realtime), Tauri/Rust, CI/CD, releases assinadas e revisão de PRs |
| **Lucas Assis da Costa Pereira** | Back end | Regras de negócio (`application`), camada de dados, agenda/capacidade, pagamentos, garantia e testes unitários |
| **Roniere Freire de Oliveira Junior** | Front end · Representante do Cliente | Validação de domínio com a oficina real, login, cadastro de clientes, máquinas e fluxo de abertura de OS com checklist |
| **Anderson da Cruz Almeida** | Front end | Painel Kanban da bancada (4 colunas e arraste), laudo técnico, orçamento e mensagens para WhatsApp |
| **João Victor Ferreira da Silva** | Front end · UI/UX | Design system (`shadcn/ui`), portal web mobile-first, tela de entrega, pagamento simulado e termo de garantia |

---

## 9. Status Atual do Desenvolvimento

- **Marco atual:** **MVP completo entregue e promovido em `main` (`v1.4.0` · Documentação consolidada `v4.6`)**, superando a implementação inicial prevista para a Unidade III com aplicativo desktop instalável, portal web publicado em produção e banco relacional real com 11 migrações.
- **Resumo do Backlog ([`backlog.md`](docs/06-metodologia-cronograma/backlog.md)):** **11 histórias implementadas**, **2 parcialmente implementadas** (*WhatsApp no painel Pedidos* e *integração HTTP direta com API Sandbox externa do Mercado Pago*, mantendo simulação local funcional) e **4 não implementadas** (evoluções planejadas pós-MVP: multi-oficina `ADR-007`, estoque/NF-e, app nativo em lojas e desativação do simulador para entrada comercial).
- **Qualidade verificada:** `tsc -b` (0 erros), `oxlint` (0 avisos/erros), Prettier conforme, **44 suítes / 209 testes automatizados Web (Vitest)** + **7 testes unitários Rust (`cargo test`)** verdes, CI automatizado em todo PR e atualização automática assinada com Ed25519.
- **Processo e governança:** fluxo Kanban no Trello ([CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos)), Git Flow (`main` ← `develop` ← `dev/<nome>`), Conventional Commits sem marca de IA e regras detalhadas em [`CONTRIBUTING.md`](CONTRIBUTING.md) e [`TEAM.md`](TEAM.md).
