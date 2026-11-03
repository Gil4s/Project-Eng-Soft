# Cronograma de Execução e Calendário Acadêmico — UFERSA 2026.2

> **Disciplina:** Engenharia de Software  
> **Instituição:** Universidade Federal Rural do Semi-Árido (UFERSA)  
> **Semestre Letivo:** 2026.2  
> **Tech Lead / Scrum Master:** Guilherme Silva Aguiar (Gil)

---

## 1. Prazos Oficiais e Margem de Segurança

Conforme estabelecido pela coordenação da disciplina e alinhado com o calendário acadêmico da UFERSA, o cronograma foi construído com **margem de antecipação estratégica de 17 dias** antes do término das aulas, 18 dias antes do início dos exames finais e 25 dias antes do fim deles:

| Marco Acadêmico | Data de Referência | Status do Projeto |
|---|---|---|
| **Início da Unidade II** | 29/09/2026 | Entrevista de Requisitos com Roniere & Concepção |
| **Entrega Planejamento & Modelagem (Unidade II)** | 03/11/2026 | Entregue; reenvio com correções (versão 3.0) |
| **Início da Unidade III (Sprints de Código)** | 04/11/2026 | Início do desenvolvimento de telas e Supabase |
| **Code Freeze e Entrega Final da Equipe** | **20/11/2026** | **Envio final (17 dias antes do término letivo)** |
| **Fim do Período de Aulas Regulares** | 07/12/2026 | Margem de folga cumprida com segurança |
| **Exames Finais / Recuperação** | 08/12/2026 a 15/12/2026 | Nenhuma entrega da equipe concorre com exames |

---

## 2. Estrutura de Sprints (Scrumban)

```mermaid
gantt
    title Cronograma de Desenvolvimento CosturaOS (UFERSA 2026.2)
    dateFormat  YYYY-MM-DD
    section Unidade II
    Entrevista e Requisitos           :done, 2026-09-29, 2026-10-05
    Modelagem UML e DER Lógico        :done, 2026-10-06, 2026-10-25
    Consolidação e PDFs Unidade II    :done, 2026-10-26, 2026-11-03
    section Unidade III
    Sprint 1 - Scaffolding e Clientes :active, 2026-11-04, 2026-11-09
    Sprint 2 - OS e Checklist Bancada :2026-11-10, 2026-11-15
    Sprint 3 - Portal Web e WhatsApp  :2026-11-16, 2026-11-20
    section Margem de Segurança
    Buffer e Apresentação Final       :crit, 2026-11-21, 2026-12-07
```
