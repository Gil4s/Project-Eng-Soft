# Cronograma de Execução e Marcos do Kanban — UFERSA 2026.2

> **Disciplina:** Engenharia de Software  
> **Instituição:** Universidade Federal Rural do Semi-Árido (UFERSA)  
> **Semestre Letivo:** 2026.2  
> **Metodologia:** Kanban (fluxo contínuo no Trello, limite WIP de 2 cards em andamento por pessoa)  
> **Tech Lead & Arquiteto:** Guilherme Silva Aguiar (Gil)

---

## 1. Calendário Acadêmico e Margem de Segurança

O cronograma foi alinhado ao calendário oficial da UFERSA 2026.2, preservando folga antes do encerramento das aulas regulares (`07/12/2026`) e sem concorrência com os exames finais (`08/12` a `15/12/2026`). Na reunião de alinhamento da implementação (`20/11/2026`), a equipe substituiu o formato inicial de sprints (Scrumban) pelo **fluxo contínuo em Kanban** no quadro único [CosturaOS](https://trello.com/b/Ga3W1NCE/costuraos), organizado em miniquadros de **Back end** e **Front end** integrados na branch `develop`.

| Marco | Data | Entregáveis e Evidências | Status |
|---|---|---|---|
| **Início da Unidade II** | 29/09/2026 | Entrevista de elicitação com o representante da oficina (Roniere) e definição de escopo | Concluído |
| **Documentação e Modelagem (Unidade II)** | 03/11 e 09/11/2026 | Requisitos, UML (Casos de Uso, Classes), DER lógico em 3FN, `schema.sql` e PDF v3.2 no modelo SIGAA | Concluído |
| **Alinhamento Kanban e Base do Monorepo** | 20/11/2026 | Quadro único no Trello, `SETUP.md`/`CONTRIBUTING.md`/`TEAM.md`, monorepo Tauri + React + Portal + CI (`PR #1`–`#3`) | Concluído |
| **Marco `v0.1.0` → `v0.1.1` (Infra e Updater)** | 21/11/2026 | Projeto Supabase `costuraos`, Realtime, catálogo de serviços (ADR-006), `costuraos-releases` (ADR-008) e prova de atualização automática (`PR #4`) | Concluído |
| **Marco `v0.2.0` (Integração dos 5 integrantes)** | 29/11/2026 | Integração na `develop` dos módulos de Back end e Front end de toda a equipe (`PR #5`–`#11`) | Concluído |
| **Marco `v0.3.0` e `v0.3.1` (Operação Real no Supabase)** | 29/11/2026 | Gateways reais, etiqueta térmica em Rust, rate limit no portal (`RNF04`), auth sem corrida e refinamento responsivo (`PR #12`–`#13`) | Concluído |
| **Marco `v0.4.0` (Janela Própria, Cadastro e Instalador)** | 29/11/2026 | Instalador NSIS com marca CosturaOS, janela própria sem piscar, fluxo proprietário de atualizações/novidades e cadastro por convite (`PR #14`) | Concluído |
| **Marco `v0.5.0` (Barra Superior e Portal na Vercel)** | 29/11/2026 | Barra operacional superior, card sintetizado de atualizações, portal mobile-first com Agenda Online publicado em `costuraos-portal.vercel.app`, SMTP customizado e OTP de 6 dígitos (`PR #15`–`#16`) | Concluído |
| **Marco `v0.6.0` (Simplificação de Balcão e Agenda Mapa de Calor)** | 29/11/2026 | Janela desktop travada (`1080×680`), barra superior limpa, Bancada em 4 colunas, modal `Abrir Serviço`, Agenda Mapa de Calor + 3 Próximas Entregas e release assinada `v0.6.0` (`PR #17`–`#20`) | Concluído |
| **Consolidação Final (`develop → main` · `v1.0.0` · Docs v4.0)** | 29/11/2026 | Documentação consolidada v4.0 (Word + PDFs), promoção oficial `develop → main`, release `v1.0.0` assinada e entrega pronta para apresentação (`01/12/2026`) | Concluído |
| **Fim das Aulas Regulares (UFERSA 2026.2)** | 07/12/2026 | Encerramento oficial do período letivo | Referência |
| **Exames Finais / Recuperação** | 08/12 a 15/12/2026 | Período livre de entregas da equipe | Referência |

---

## 2. Regras do Fluxo Contínuo (Kanban)

- **Quadro único no Trello:** `Guia e cores` → `Back end · Backlog / A fazer` e `Front end · Backlog / A fazer` → `Em andamento (máx. 2 por pessoa)` → `Em revisão (PR aberto)` → `Concluído`.
- **Propriedade visual:** cada cartão leva capa cheia na cor do responsável (`Azul` Guilherme, `Roxo` Lucas, `Laranja` Roniere, `Verde` Anderson, `Amarelo` João Victor; `Vermelho` marca bloqueio ou urgência).
- **Fluxo de integração:** cada integrante atua na sua branch pessoal (`dev/<nome>`), sincroniza com `git pull origin develop` (sempre merge, nunca rebase), abre Pull Request com CI verde (`commits`, `web`, `rust`, `Vercel`) e recebe revisão do Tech Lead antes de entrar na `develop`.
- **Entregas incrementais:** cada marco na `develop` gera versão assinada (Ed25519) em `Gil4s/costuraos-releases`, permitindo que toda a equipe valide o aplicativo instalado por atualização automática.

---

## 3. Linha do Tempo Visual (Unidades II e III)

```mermaid
gantt
    title Marcos do Kanban — CosturaOS (UFERSA 2026.2)
    dateFormat  YYYY-MM-DD
    section Unidade II (Requisitos e Modelagem)
    Entrevista e Levantamento            :done, 2026-09-29, 2026-10-08
    Modelagem UML e DER Lógico           :done, 2026-10-09, 2026-10-28
    Consolidação e Entrega PDF v3.2      :done, 2026-10-29, 2026-11-09
    section Unidade III (Kanban Contínuo)
    Base Monorepo, Trello e Supabase     :done, 2026-11-20, 2026-11-22
    Integração Equipe e Operação (v0.2-v0.5) :done, 2026-11-23, 2026-11-29
    Simplificação Balcão e Agenda (v0.6) :done, 2026-11-29, 2026-11-30
    section Fechamento Acadêmico
    Release v1.0.0 na main e Docs v4.0   :done, milestone, 2026-11-29, 1d
    Apresentação Final da Unidade III    :milestone, 2026-12-01, 1d
    Margem até Fim das Aulas             :2026-12-02, 2026-12-07
```
