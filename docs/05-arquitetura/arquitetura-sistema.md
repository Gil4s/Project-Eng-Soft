# Arquitetura do Sistema — CosturaOS

> **Sistema:** CosturaOS  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Tech Lead / Arquiteto:** Guilherme Silva Aguiar (Gil)

---

## 1. Visão Geral da Arquitetura

O **CosturaOS** adota uma arquitetura em camadas baseada em **Clean Architecture Simplificada**, separando a lógica pura de negócios das dependências externas de infraestrutura e interfaces:

```
┌─────────────────────────────────────────────────────────────┐
│                  CAMADA DE APRESENTAÇÃO (UI)                │
│   Web / PWA (React + Tailwind CSS + shadcn/ui + Lucide)     │
│   Desktop Nativo (Tauri v2 / Rust — < 50MB RAM)            │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│             CASOS DE USO (APPLICATION / USE CASES)          │
│   AbrirOS, TriarTempo, AtualizarStatus, CalcularOrcamento   │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                    DOMÍNIO (DOMAIN ENTITIES)                │
│   Cliente, Equipamento, OrdemServico, Checklist, Itens      │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                  INFRAESTRUTURA (ADAPTERS)                  │
│   Supabase (PostgreSQL 15+ & Realtime)                      │
│   Gateway Sandbox (Mercado Pago API)                        │
│   WhatsApp API Link Formatter                               │
│   Tauri Thermal Printer Plugin                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Tecnologias Adotadas

- **Frontend Core:** React 19, Vite, TypeScript, Tailwind CSS 4, Lucide React e shadcn/ui.
- **Backend & Persistência:** TypeScript, Supabase Client e PostgreSQL em nuvem.
- **Desktop Nativo:** Tauri v2 envelopando a compilação do Vite com backend em Rust.
- **Hospedagem & CDN:** Vercel com deploys contínuos a partir das branches do repositório.
- **Mensageria:** Deep Links padronizados (`https://wa.me/...`) para disparo sem custo de API comercial.
