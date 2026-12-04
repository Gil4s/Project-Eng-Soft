# CosturaOS — Documentação de Engenharia de Software

> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Sistema:** CosturaOS — Gestão Especializada de Manutenção de Máquinas de Costura e Bordar  
> **Tech Lead & Arquiteto:** Guilherme Silva Aguiar (Gil)  
> **Guia de Contexto para Agentes de IA e Desenvolvedores**

Este diretório contém toda a documentação viva, formal e técnica do projeto CosturaOS, estruturada de forma modular para guiar tanto os desenvolvedores da equipe quanto agentes autônomos de Inteligência Artificial (Claude Code, Cursor, Codex, Antigravity).

---

## Mapa de Diretórios e Documentos

```text
docs/
├── README.md                                  # Este índice central de documentação
├── 01-visao-escopo/
│   └── visao-e-escopo.md                      # Declaração do problema, objetivos e limites do sistema
├── 02-requisitos/
│   ├── requisitos-funcionais-e-nao-funcionais.md # RF01-RF14 e RNF01-RNF06
│   └── regras-de-negocio.md                   # RN01 a RN08 (Checklist, 40min vs 4h, garantia, etc.)
├── 03-modelagem-uml/
│   ├── 01-casos-de-uso.puml                   # Código PlantUML do Diagrama de Casos de Uso
│   ├── 01-casos-de-uso.md                     # Relações e especificação textual dos Casos de Uso (CSU01-CSU12)
│   ├── 02-diagrama-classes.puml               # Código PlantUML do Diagrama de Classes
│   ├── 02-diagrama-classes.md                 # Detalhamento das entidades e operações
│   ├── 03-maquina-estados.puml                # Código PlantUML da Máquina de Estados da OS
│   ├── 03-maquina-estados.md                  # Ciclo de vida da OS na oficina e bancada
│   ├── 04-diagrama-sequencia.puml             # Código PlantUML do Diagrama de Sequência
│   ├── 04-diagrama-sequencia.md               # Sequência da abertura de OS e WhatsApp
│   ├── 05-der-logico.puml                     # Código PlantUML do Diagrama Entidade-Relacionamento
│   └── 05-der-logico.md                       # Especificação das entidades relacionais
├── 04-banco-dados/
│   ├── schema.sql                             # DDL executável para PostgreSQL / Supabase
│   └── dicionario-de-dados.md                 # Descrição das tabelas, tipos e restrições
├── 05-arquitetura/
│   ├── arquitetura-sistema.md                 # Visão geral, tecnologias, pastas, fluxo e responsabilidades
│   └── decisoes-arquiteturais.md              # ADRs (ADR-001 a ADR-011)
├── 06-metodologia-cronograma/
│   ├── backlog.md                             # Backlog atualizado: histórias de usuário, priorização e status
│   ├── cronograma-ufersa.md                   # Calendário acadêmico, marcos Kanban e datas de entrega
│   └── equipe-e-papeis.md                     # Atribuições dos 5 membros e regras de review
├── entrega/                                   # Documentação oficial de entrega (versão 4.6)
│   ├── documentacao-costuraos.md              # Fonte do documento (editar aqui)
│   ├── CosturaOS_Documentacao_Engenharia_Software.docx / .pdf  # Gerados por scripts/build_documentacao.py
│   └── img/                                   # Diagramas exportados do Lucidchart (versão enxuta)
├── 07-prompts-ia/
│   └── CLAUDE_LUCIDCHART_PROMPT.md            # Prompt otimizado para gerar os 5 diagramas no Lucidchart
├── 08-frontend/
│   └── guia-de-componentes.md                 # Onde buscar componentes prontos, como adaptar e limites de uso
├── 09-execucao/
│   ├── README.md                              # Registro de execução: linha do tempo, reuniões, treinamento e tecnologias
│   ├── alinhamento-v0.6.0.md                  # Divisão de tarefas e alinhamento da equipe
│   ├── roteiro-demonstracao.md                # Roteiro de demonstração ao vivo dos requisitos funcionais
│   ├── treinamento-git-flow.md                # Treinamento da equipe: branches, ciclo do card, testes e correção urgente
│   └── atas/                                  # Uma ata por reunião (AAAA-MM-DD-assunto.md) e o modelo
└── dist-pdf/                                  # Caderno oficial de PDFs gerados para a disciplina
    ├── 00_Documento_Completo_Consolidado.pdf
    ├── 01_Visao_e_Escopo.pdf
    ├── 02_Levantamento_Requisitos.pdf
    ├── 03_Diagrama_Casos_de_Uso_UML.pdf
    ├── 04_Diagrama_Classes_UML.pdf
    ├── 05_Diagrama_Entidade_Relacionamento_DER.pdf
    ├── 06_Arquitetura_e_Estados_OS.pdf
    └── 07_Guia_Tarefas_Equipe_e_Cronograma.pdf
```

---

## Resumo dos Diferenciais de Negócio (Oficina Real)

1. **Checklist Obrigatório de Acessórios:** Nenhuma máquina entra sem conferência dos itens periféricos (pedal elétrico, cabos, caixa de bobina, sapatas/calcadores e bastidores de bordar).
2. **Triagem de Tempo:** Separação entre serviço rápido (~40 min) e complexo (~4h), otimizando o rodízio do espaço físico de bancada.
3. **Portal Público Web:** O cliente consulta o andamento da máquina pelo smartphone usando `Número da OS + 4 últimos dígitos do celular`, sem precisar ligar ou ir à oficina.
4. **Notificações via WhatsApp:** Envio de laudos e aviso de máquina pronta com 1 clique, por link `wa.me` com a mensagem preenchida (ADR-004).
5. **Garantia de 90 Dias:** Emissão de certificado digital de garantia legal (CDC).
