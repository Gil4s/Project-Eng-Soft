# CLAUDE.md — Contexto e Guia para Claude (CosturaOS / Engenharia de Software)

> **Projeto:** CosturaOS — Sistema de Gestão Especializada para Oficina de Máquinas de Costura e Bordar  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Tech Lead & Arquiteto:** Guilherme Silva Aguiar (Gil)  
> **Metodologia:** Kanban (quadro no Trello)  
> **Idioma:** Conversas, interface e documentação em PT-BR. Código, identificadores e commits em inglês.

---

## 1. Visão do Projeto e Domínio do Negócio

O **CosturaOS** é um sistema projetado para solucionar os gargalos operacionais reais da oficina mecânica de máquinas de costura do pai de um dos integrantes (Roniere):
- **Extravio de Acessórios:** Clientes deixam pedais de reostato, cabos de força, caixas de bobina, calcadores especiais e bastidores de bordar. O sistema exige **Checklist Digital Obrigatório** na entrada e na devolução.
- **Triagem de Tempo:** Separação explícita entre reparos rápidos de regulagem e lubrificação (~40 min) e manutenções complexas em máquinas eletrônicas/bordadeiras (~4 horas). A triagem vem do catálogo de serviços da oficina: cada serviço tem modalidade e duração própria, e a agenda soma as durações para controlar a capacidade da bancada por dia (ADR-006).
- **Gargalo de Atendimento:** Portal Público Web responsivo onde o cliente consulta o status da OS pelo celular (OS + 4 últimos dígitos do telefone), eliminando interrupções no balcão em mais de 70%.
- **Orçamentos Ágeis:** Disparo de laudo e orçamento detalhado (serviço + peças) diretamente para o WhatsApp do cliente.
- **Segurança Jurídica:** Emissão de Termo de Garantia formal de 90 dias (CDC art. 26) com comprovante digital.

---

## 2. Equipe e Divisão de Papéis

1. **Guilherme Silva Aguiar (Gil):** Back end, Tech Lead, Arquiteto de Software, DevOps; acesso a todas as áreas.
2. **João Victor Ferreira da Silva:** Front end & UI/UX (design system, portal do cliente, entrega).
3. **Lucas Assis da Costa Pereira:** Back end (regras de negócio, acesso ao banco, pagamentos).
4. **Anderson da Cruz Almeida:** Front end (bancada Kanban, laudo, orçamento, WhatsApp).
5. **Roniere Freire de Oliveira Junior:** Front end & Repr. da oficina (login, clientes, máquinas, abertura de OS).

---

## 3. Stack Tecnológica e Arquitetura

- **Frontend Web/PWA:** React 18+ com Vite, TypeScript, Tailwind CSS, Lucide React e shadcn/ui.
- **Desktop Nativo (Oficina):** Tauri v2 (Rust) envelopando a aplicação web (consumo < 50MB RAM e suporte à impressão térmica de etiquetas).
- **Backend & Dados:** TypeScript / Serverless Functions + Supabase (PostgreSQL 15+ em nuvem com Realtime).
- **Pagamentos Sandbox:** API Mercado Pago (PIX dinâmico com QR Code e cartão de crédito).
- **Deploy Contínuo:** Vercel (Web / Portal Público) + GitHub Actions para build do instalador Tauri.

### Clean Architecture Simplificada:
- `domain/`: Entidades puras (`Cliente`, `Equipamento`, `OrdemServico`, `ChecklistAcessorios`, `ItemServicoPeca`).
- `application/`: Casos de uso (`AbrirOS`, `AtualizarStatus`, `CalcularOrcamento`, `EmitirGarantia`).
- `infrastructure/`: Clientes do Supabase, adaptadores de pagamento e impressão.
- `ui/`: Páginas, componentes visuais e hooks React.

---

## 4. Mapa da Documentação (`docs/`)

Toda a documentação do projeto está estruturada na pasta `docs/`:
- [`docs/README.md`](docs/README.md): Índice geral de navegação para IAs e desenvolvedores.
- [`docs/01-visao-escopo/`](docs/01-visao-escopo/): Declaração do problema, objetivos, escopo in/out.
- [`docs/02-requisitos/`](docs/02-requisitos/): Requisitos funcionais (RF01-RF14), não-funcionais (RNF01-RNF06) e regras de negócio (RN01-RN08).
- [`docs/03-modelagem-uml/`](docs/03-modelagem-uml/): Diagramas de Casos de Uso, Classes, Máquina de Estados, Sequência e DER (arquivos `.puml` e `.md`).
- [`docs/04-banco-dados/`](docs/04-banco-dados/): Script DDL oficial para Supabase (`schema.sql`) e Dicionário de Dados.
- [`docs/05-arquitetura/`](docs/05-arquitetura/): Arquitetura do sistema e Decisões Arquiteturais (ADRs).
- [`docs/06-metodologia-cronograma/`](docs/06-metodologia-cronograma/): Cronograma acadêmico UFERSA 2026.2 e matriz de papéis.
- [`docs/07-prompts-ia/`](docs/07-prompts-ia/): Prompts especializados para IAs (incluindo integração Claude + Lucidchart).
- [`docs/08-frontend/`](docs/08-frontend/): Guia de componentes do front end (onde pesquisar, como adaptar, limites de uso).
- [`docs/09-execucao/`](docs/09-execucao/): Registro de execução: linha do tempo, atas das reuniões semanais, treinamento de Git Flow e tecnologias adotadas.

---

## 5. Como Guiar e Operar no Projeto

1. **Sempre respeite as regras de negócio:** Nunca crie telas de OS sem o checklist de acessórios ou sem a escolha do serviço do catálogo, que define a triagem de tempo (40min vs 4h) e a duração prevista.
2. **Git Workflow:** Conventional Commits em inglês, sem nenhuma marca de IA (`Co-Authored-By` de ferramenta é recusado pelo hook e pelo CI). Cada integrante trabalha na sua `dev/<nome>` e abre PR para a `develop`; `main` e `develop` são protegidas. Regras completas em `CONTRIBUTING.md`, divisão em `TEAM.md`, ambiente em `SETUP.md`.
3. **Modelagem no Lucidchart:** Consulte o prompt em `docs/07-prompts-ia/CLAUDE_LUCIDCHART_PROMPT.md` para gerar os 5 diagramas UML na ferramenta oficial da disciplina.
