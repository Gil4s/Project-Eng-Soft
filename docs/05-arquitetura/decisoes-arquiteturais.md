# Registro de Decisões Arquiteturais (ADRs) — CosturaOS

> **Projeto:** CosturaOS  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)

---

### ADR-001: Adoção de Vite + React + TypeScript no Frontend
- **Status:** Aprovado.
- **Contexto:** Necessidade de scaffolding rápido, tipagem estrita de entidades complexas (peças, checklists, ordens) e tempo de compilação instantâneo para a equipe de 5 alunos.
- **Decisão:** Utilizar React com Vite e TypeScript strict mode.
- **Consequências:** Evita erros de runtime em transições de status e facilita compartilhamento de interfaces entre Web e Tauri.

---

### ADR-002: Supabase (PostgreSQL) como Backend as a Service
- **Status:** Aprovado.
- **Contexto:** O projeto acadêmico possui prazo curto (sprints semanais) e demanda banco relacional com suporte a chaves estrangeiras fortes e atualizações em tempo real (Realtime).
- **Decisão:** Utilizar Supabase com PostgreSQL em nuvem.
- **Consequências:** Elimina a necessidade de gerenciar servidor VPS próprio e provê painel web e APIs REST automáticas.

---

### ADR-003: Tauri v2 (Rust) para o Executável de Balcão
- **Status:** Aprovado.
- **Contexto:** O balcão da oficina possui computadores com hardware modesto. O Electron consumiria mais de 300MB de RAM.
- **Decisão:** Envelopar o frontend Vite com Tauri v2.
- **Consequências:** Binário final leve (< 15MB), consumo inferior a 50MB de RAM e acesso direto a portas seriais/USB para impressoras de etiquetas térmicas.

---

### ADR-004: Disparo de Mensagens via WhatsApp via URL Universal
- **Status:** Aprovado.
- **Contexto:** A API oficial do WhatsApp Business (Meta Cloud API) exige CNPJ verificado e custos por mensagem incompatíveis com o escopo acadêmico.
- **Decisão:** Formatar links universais (`https://wa.me/55...&text=...`) codificados em URL que abrem o WhatsApp Web ou Desktop com a mensagem preenchida.
- **Consequências:** Custo zero, compatibilidade imediata e autonomia total para o operador.

---

### ADR-005: Gateway de Pagamento em Modo Sandbox (Mercado Pago)
- **Status:** Aprovado.
- **Contexto:** A disciplina exige simulação de pagamentos sem movimentação financeira real.
- **Decisão:** Integrar o SDK do Mercado Pago exclusivamente utilizando chaves públicas e privadas de Sandbox.
- **Consequências:** Permite testar emissão de QR Code PIX e retorno de aprovação sem custos financeiros.
