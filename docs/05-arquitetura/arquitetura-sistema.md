# Arquitetura do Sistema — CosturaOS

> **Sistema:** CosturaOS — Gestão de Manutenção de Máquinas de Costura e Bordar  
> **Disciplina:** PEX0162 — Engenharia de Software (UFERSA · CMPF · 2026.2)  
> **Tech Lead / Arquiteto:** Guilherme Silva Aguiar (Gil)  
> **Versão de referência:** `v1.4.0` (Documentação consolidada `v4.6`)

---

## 1. Visão Geral e Tecnologias Utilizadas

O **CosturaOS** adota uma arquitetura em camadas inspirada em **Clean Architecture simplificada** dentro de um **monorepo npm workspaces**, separando entidades puras de domínio, regras de negócio (casos de uso), adaptadores de infraestrutura e interfaces de usuário. A mesma base de domínio e banco central atende duas aplicações complementares:

1. **Aplicativo Desktop de Balcão (`apps/desktop`):** executável Windows nativo em **Tauri v2 (Rust)** envelopando uma SPA React, projetado para rodar leve (< 50 MB RAM) em computadores modestos de oficina e gerar etiquetas térmicas de balcão.
2. **Portal Web e Agenda Online (`apps/portal`):** aplicação web *mobile-first* hospedada na **Vercel** (`https://costuraos-portal.vercel.app`), permitindo que clientes acompanhem a OS e consultem dias livres sem instalar aplicativo e sem criar conta, além de oferecer fila ao vivo para operários autenticados.

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     CAMADA DE APRESENTAÇÃO (UI)                      │
│  apps/desktop (Tauri v2 + React 19 + Tailwind CSS 4 + shadcn/ui)     │
│  apps/portal  (React 19 + Vite + Vercel — mobile-first, 3 abas)      │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
┌──────────────────────────────────▼───────────────────────────────────┐
│                 REGRAS DE APLICAÇÃO (APPLICATION)                    │
│  apps/desktop/src/application/  ·  apps/portal/src/application/      │
│  Transições de status · Cálculo de orçamento · Nº OS · WhatsApp      │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
┌──────────────────────────────────▼───────────────────────────────────┐
│                 DOMÍNIO COMPARTILHADO (DOMAIN)                       │
│  packages/shared/src/domain/                                         │
│  Cliente · Equipamento · Servico · OrdemServico · Checklist · Itens  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
┌──────────────────────────────────▼───────────────────────────────────┐
│                    INFRAESTRUTURA (ADAPTERS)                         │
│  Supabase (PostgreSQL 15+, Auth/SMTP OTP, RLS, RPCs e Realtime)      │
│  Tauri v2 / Rust (Etiqueta térmica 58/80 mm · Updater Ed25519)       │
│  Links universais WhatsApp (wa.me) · Pagamentos simulados (Sandbox)  │
└──────────────────────────────────────────────────────────────────────┘
```

### Stack Tecnológica Adotada

| Camada | Tecnologias | Papel na Solução |
|---|---|---|
| **Frontend Desktop e Web** | React 19, TypeScript (`strict: true`), Vite 8, Tailwind CSS 4, shadcn/ui, Lucide, React Router, TanStack Query, React Hook Form, Zod, Sonner | Interfaces tipadas, validação de formulários, cache de consultas e experiência de balcão responsiva |
| **Desktop Nativo** | Tauri v2, Rust, instalador NSIS personalizado, plugin `updater` (assinatura Ed25519) | Executável leve no Windows, janela própria sem rolagem externa (`1080×680`), impressão térmica 58/80 mm e atualização automática |
| **Backend e Persistência** | Supabase (PostgreSQL 15+, Row Level Security, Triggers, RPCs `SECURITY DEFINER`, Supabase Auth com SMTP customizado OTP 6 dígitos e Supabase Realtime) | Banco relacional centralizado, autorização de operadores no banco (ADR-009), rate limit público e sincronização em tempo real |
| **Deploy e Distribuição** | Vercel (`costuraos-portal.vercel.app`) e GitHub Releases público (`Gil4s/costuraos-releases`, ADR-008) | Publicação contínua do portal web e distribuição pública de instaladores assinados mantendo o código privado |
| **Qualidade e CI/CD** | GitHub Actions (`ci.yml`, `release.yml`, `publicar-versao.yml`), Vitest, Testing Library, oxlint, Prettier, `cargo fmt`, `cargo clippy`, `cargo test` | Verificação automatizada de commits, tipagem, lint, formatação, testes Web/Rust e empacotamento Windows |

---

## 2. Estrutura de Pastas do Projeto

```text
Project-Eng-Soft/
├── apps/
│   ├── desktop/                       # Aplicativo desktop de balcão (Tauri v2 + React)
│   │   ├── src/
│   │   │   ├── application/           # Regras puras (statusTransitions, budgetCalculator, whatsappMessage, serviceOrderNumber, appUpdates, releaseNotes)
│   │   │   ├── components/            # Design system shadcn/ui, AppLayout, barra operacional, calendário central e moldura de janela Windows
│   │   │   ├── features/              # Módulos funcionais do balcão:
│   │   │   │   ├── agenda/            # Calendário Mapa de Calor + 3 Próximas Entregas + modal do dia
│   │   │   │   ├── ajustes/           # Capacidade da oficina, expediente e código de convite da equipe
│   │   │   │   ├── bancada/           # Quadro Kanban simplificado (4 colunas) com arraste (drag-and-drop) e alertas de lotação
│   │   │   │   ├── clientes/          # Busca, cadastro e edição de clientes
│   │   │   │   ├── entrega/           # Conferência de devolução, pagamento (dinheiro/PIX/cartão simulado) e garantia de 90 dias
│   │   │   │   ├── login/             # Login e cadastro de operadores com convite + OTP de 6 dígitos
│   │   │   │   ├── maquinas/          # Cadastro (14 tipos) e histórico completo por número de série (RF14)
│   │   │   │   ├── orcamento/         # Gateway e regras de laudo/orçamento
│   │   │   │   ├── ordens/            # Modal Abrir Serviço (triagem pelo catálogo, acessórios, aprovação e etiqueta térmica)
│   │   │   │   ├── pedidos/           # Painel de Pedidos e Histórico com calendário por pedido, valores, itens e movimentações
│   │   │   │   ├── servicos/          # Catálogo configurável de serviços (minutos, horas ou dias)
│   │   │   │   ├── simulador/         # Botão temporário para recriar o cenário de demonstração (ADR-011)
│   │   │   │   └── updates/           # Fluxo proprietário de atualização automática e novidades da versão
│   │   │   ├── infrastructure/        # Cliente Supabase, AuthProvider, service-data, etiqueta.ts e tauriUpdaterProvider
│   │   │   └── lib/                   # Formatação de moeda/telefone/CPF e utilitários compartilhados
│   │   └── src-tauri/                 # Backend nativo em Rust (Tauri v2)
│   │       ├── src/                   # lib.rs, main.rs e etiqueta.rs (comandos térmicos 58/80 mm + testes unitários)
│   │       └── windows/nsis/          # Imagens e tradução PT-BR do instalador NSIS
│   └── portal/                        # Portal Público Web e Agenda Online (hospedado na Vercel)
│       └── src/
│           ├── application/           # Caso de uso consultarOs (validação de OS + 4 últimos dígitos)
│           ├── components/            # Abas Acompanhar OS, AgendaOnlineTab, ContaEquipeTab, ResultadoOSCard e StatusTimeline
│           └── infrastructure/        # Cliente Supabase dedicado ao portal
├── packages/
│   └── shared/                        # Domínio compartilhado entre desktop e portal
│       └── src/domain/                # Entidades puras (entities.ts) e enumerações oficiais (enums.ts)
├── supabase/
│   ├── migrations/                    # 11 migrações SQL incrementais (schema, RLS, Realtime, catálogo, rate limit, convite, autorização, multidia e 14 tipos)
│   └── seed/                          # demo.sql e remover-demo.sql (cenário fictício reproduzível para demonstração)
├── docs/                              # Documentação completa de Engenharia de Software
│   ├── 01-visao-escopo/               # Problema, objetivos e fronteiras do MVP
│   ├── 02-requisitos/                 # RF01–RF14, RNF01–RNF06 e RN01–RN08
│   ├── 03-modelagem-uml/              # Casos de Uso, Classes, Máquina de Estados, Sequência e DER (.puml e .md)
│   ├── 04-banco-dados/                # schema.sql, dicionario-de-dados.md e template HTML de e-mail OTP
│   ├── 05-arquitetura/                # Este documento e decisoes-arquiteturais.md (ADR-001 a ADR-011)
│   ├── 06-metodologia-cronograma/     # backlog.md, cronograma-ufersa.md e equipe-e-papeis.md
│   ├── 08-frontend/                   # guia-de-componentes.md
│   ├── 09-execucao/                   # Linha do tempo, atas, treinamento Git Flow e roteiro-demonstracao.md
│   ├── entrega/                       # Documentação oficial consolidada v4.6 (Markdown, DOCX, PDF e 5 separados)
│   └── release/                       # NOVIDADES.md (notas embarcadas no app e publicadas no latest.json)
├── scripts/                           # Automação de build da documentação, verificação de commits/ambiente e publicação de releases
└── .github/workflows/                 # Pipelines de CI (ci.yml) e CD (release.yml, publicar-versao.yml)
```

---

## 3. Fluxo Básico de Funcionamento da Aplicação

```mermaid
flowchart LR
    A["1. Login / Cadastro<br/>(Convite + OTP 6 dígitos)"] --> B["2. Clientes e Máquinas<br/>(Histórico por nº de série)"]
    B --> C["3. Abrir Serviço<br/>(Catálogo + Acessórios + Etiqueta)"]
    C --> D["4. Bancada 4 Colunas<br/>(Clique ou Arraste + Realtime)"]
    D --> E["5. Pedidos / Orçamento<br/>(Laudo, Itens e Aprovação)"]
    E --> D
    D --> F["6. Agenda Mapa de Calor<br/>(Capacidade e 3 Próximas Entregas)"]
    D --> G["7. Entrega e Saída<br/>(Conferência + Pagamento + Garantia 90d)"]
    D -. "Supabase Realtime / RPCs<br/>sem PII (RNF04)" .-> H["8. Portal Web (Celular)<br/>Acompanhar OS + Agenda Online"]
```

### Etapas do Fluxo Integrado

1. **Acesso seguro da equipe (RF01 / ADR-009):** o operador autentica-se com e-mail e senha. Novos integrantes criam conta com código de convite validado no banco (hash SHA-256 + rate limit por IP) e confirmação por código OTP de 6 dígitos enviado por e-mail; o gatilho no PostgreSQL autoriza a conta (`perfis_operadores.autorizado = true`) e libera as políticas RLS.
2. **Entrada da máquina e triagem (RF02–RF06 / CSU01–CSU04):** o atendente seleciona ou cadastra o cliente e a máquina, escolhe um serviço ativo do catálogo (que define a modalidade *Rápido ~40 min* ou *Complexo ~4 h* e a duração em minutos, horas ou dias), recebe a sugestão do primeiro dia livre na bancada (`sugerir_dia_bancada`), registra os acessórios deixados e gera a OS com número sequencial único, opção de etiqueta térmica (58/80 mm) e comprovante no WhatsApp (`wa.me`).
3. **Execução na Bancada e Agenda (RF07–RF09 / CSU05–CSU06, CSU12):** as ordens ativas aparecem nas 4 colunas da Bancada (*Entrada e Orçamento*, *Em Conserto*, *Aguardando Peça* e *Pronta*), preservando os 8 estados internos no banco. Mudanças de estado acontecem por clique ou arraste validado por `statusTransitions.ts`, gravando cada transição em `historico_status`. O painel **Pedidos** concentra laudo técnico, itens de serviço/peça, cálculo exato em centavos e movimentações; a **Agenda** soma a ocupação por dia (incluindo serviços de múltiplas jornadas) em um mapa de calor mensal e destaca as 3 próximas entregas.
4. **Acompanhamento público no Portal Web (RF11 / CSU08):** a cada alteração em `ordens_servico`, os dados ficam imediatamente disponíveis no portal (`https://costuraos-portal.vercel.app`). O cliente informa o número da OS e os 4 últimos dígitos do celular; a RPC `SECURITY DEFINER` `consultar_os_publica` aplica limite de 5 tentativas inválidas por IP em 15 minutos e retorna apenas máquina, status, laudo e previsão — sem expor nome, telefone ou endereço. Na aba **Agenda**, qualquer pessoa vê os dias livres ou lotados sem dados pessoais, enquanto operários autenticados acompanham a fila ao vivo via Supabase Realtime.
5. **Entrega, quitação e garantia (RF04, RF12–RF13 / CSU09–CSU11):** quando a OS está `Pronta`, a Bancada oferece mensagem de retirada pronta para copiar. No balcão, o operador confere a devolução de todos os acessórios marcados na entrada (`RN01`), registra o pagamento (dinheiro no balcão ou PIX/cartão simulados) e emite o **Termo de Garantia legal de 90 dias** (CDC, art. 26, II), encerrando o ciclo como `Entregue`.

---

## 4. Responsabilidades dos Principais Componentes

| Componente | Onde fica | Responsabilidades Principais |
|---|---|---|
| **Domínio Compartilhado** | `packages/shared/src/` | Define entidades (`Cliente`, `Equipamento`, `Servico`, `OrdemServico`, `ChecklistAcessorios`, `ItemServicoPeca`, `HistoricoStatus`, `Pagamento`) e enumerações oficiais (8 status da OS, 14 tipos de máquina, modalidades e métodos de pagamento) sem dependência de React ou Tauri. |
| **Camada de Aplicação (Regras Puras)** | `apps/desktop/src/application/` e `apps/portal/src/application/` | Implementa regras testáveis de forma isolada: máquina de estados permitidos (`statusTransitions.ts`), cálculo exato de orçamento em centavos (`budgetCalculator.ts`), numeração sequencial de OS (`serviceOrderNumber.ts`), formatação de mensagens `wa.me` (`whatsappMessage.ts`), validação da consulta pública (`consultarOs.ts`) e máquina de estados do atualizador (`appUpdates.ts`). |
| **Módulos da Interface Desktop** | `apps/desktop/src/features/` e `components/` | Orquestra a operação diária do balcão em painéis sobre a Bancada (`bancada`, `ordens`, `pedidos`, `agenda`, `clientes`, `maquinas`, `entrega`, `servicos`, `ajustes`, `login`, `updates`, `simulador`), mantendo interface limpa e validada por testes automatizados. |
| **Adaptadores de Infraestrutura** | `apps/desktop/src/infrastructure/` e `apps/portal/src/infrastructure/` | Encapsula o cliente Supabase, contexto de autenticação síncrono (`AuthProvider`), gateways de acesso ao banco, inscrição em canais Realtime, integração com comandos nativos Rust (`etiqueta.ts`) e provedor do atualizador (`tauriUpdaterProvider.ts`). |
| **Camada Nativa Desktop (Rust / Tauri v2)** | `apps/desktop/src-tauri/` | Gerencia a janela nativa do Windows sem piscar na abertura (`visible: false` com salvaguarda em Rust), formatação/exportação de etiquetas térmicas 58/80 mm (`etiqueta.rs`), verificação do canal de atualização e empacotamento NSIS assinado com Ed25519. |
| **Banco de Dados e Segurança (Supabase)** | `supabase/migrations/` e `supabase/seed/` | Mantém integridade relacional (FKs, `CHECK`, gatilhos de triagem), políticas RLS baseadas em `eh_operador()`, RPCs públicas `SECURITY DEFINER` com rate limit (`consultar_os_publica`, `disponibilidade_publica_bancada`, `validar_convite_cadastro`), cálculo de capacidade (`ocupacao_bancada`, `sugerir_dia_bancada`, `lotacao_oficina`) e cenário de demonstração (`demo.sql`). |
| **Automação de Qualidade e Entrega (CI/CD)** | `.github/workflows/` e `scripts/` | Executa em todo Pull Request a checagem de Conventional Commits sem marca de IA (`commits`), `typecheck`/`lint`/`test`/`format`/`build` (`web`) e `cargo fmt`/`clippy`/`test` (`rust`); na `main`, compila, assina e publica versões no repositório público de releases (`ADR-008` e `ADR-010`). |

---

## 5. Decisões Arquiteturais Registradas (ADRs)

Todas as justificativas técnicas, alternativas avaliadas e consequências estão detalhadas em [`decisoes-arquiteturais.md`](decisoes-arquiteturais.md):

| ADR | Decisão | Status |
|---|---|---|
| **ADR-001** | Vite + React + TypeScript (`strict: true`) para desktop e portal | Aprovado e implementado |
| **ADR-002** | Supabase (PostgreSQL, Auth, RLS e Realtime) como backend central | Aprovado e implementado |
| **ADR-003** | Tauri v2 (Rust) para executável leve de balcão (< 50 MB RAM) | Aprovado e implementado |
| **ADR-004** | Comunicação via links universais `wa.me` (custo zero, sem API paga) | Aprovado e implementado |
| **ADR-005** | Pagamentos em modo de teste (simulação local PIX/cartão na `v1.4.0`; Mercado Pago Sandbox previsto) | Aprovado (simulação ativa) |
| **ADR-006** | Catálogo configurável de serviços e agenda por capacidade da bancada | Aprovado e implementado |
| **ADR-007** | Uma oficina por banco no MVP, com arquitetura preparada para multi-oficina | Aprovado e implementado |
| **ADR-008** | Releases assinadas publicadas no repositório público `Gil4s/costuraos-releases` | Aprovado e implementado |
| **ADR-009** | Separação entre autenticação e autorização de operadores no banco (`eh_operador()`) | Aprovado e implementado |
| **ADR-010** | Publicação de releases com hora marcada (rascunho + workflow de publicação) | Aprovado e implementado |
| **ADR-011** | Simulador temporário de cenário de demonstração com trava no banco | Aprovado (temporário) |
