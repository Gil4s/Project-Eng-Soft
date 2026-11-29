# Requisitos Funcionais e Não-Funcionais — CosturaOS

> **Sistema:** CosturaOS  
> **Disciplina:** Engenharia de Software (UFERSA 2026.2)  
> **Homologação:** Unidade II (02/11/2026)

---

## 1. Requisitos Funcionais (RF)

| Código | Nome do Requisito | Descrição Detalhada | Prioridade |
|---|---|---|---|
| **RF01** | Autenticação de Operadores | O sistema deve permitir que operadores e técnicos efetuem login seguro com e-mail e senha. | Essencial |
| **RF02** | Cadastro Rápido de Clientes | O sistema deve permitir cadastrar e buscar clientes por telefone/WhatsApp, nome e CPF/CNPJ. | Essencial |
| **RF03** | Cadastro de Equipamentos | O sistema deve cadastrar máquinas vinculadas ao cliente, com tipo (doméstica mecânica, eletrônica, industrial, overlock, bordar), marca, modelo e número de série. | Essencial |
| **RF04** | Checklist de Acessórios | Na entrada e na devolução do equipamento, o sistema deve registrar a conferência obrigatória de acessórios deixados (pedal, cabos, calcadores, bobinas, bastidores). | Essencial |
| **RF05** | Abertura de Ordem de Serviço | O sistema deve gerar um número sequencial único de OS (ex: `OS-2026-0042`) associando cliente, máquina e defeito relatado. | Essencial |
| **RF06** | Triagem e Classificação de Tempo | O sistema deve manter um catálogo de serviços configurável pela oficina (nome, modalidade, duração estimada e preço base) e exigir na abertura da OS a escolha de um serviço, que classifica a OS em uma das duas modalidades de vazão: *Serviço Rápido (~40 min)* ou *Serviço Complexo (~4 horas)*. | Essencial |
| **RF07** | Gestão de Estados da OS | O sistema deve atualizar o status da OS no ciclo: `Recebida` ➔ `Em Diagnóstico` ➔ `Aguardando Aprovação` ➔ `Em Bancada` ➔ `Pronta` ➔ `Entregue`, com os desvios `Aguardando Peça` (durante o reparo) e `Recusada` (orçamento reprovado), registrando cada mudança no histórico. | Essencial |
| **RF08** | Painel de Capacidade de Bancada | O sistema deve exibir a agenda da bancada por dia, somando a duração prevista das OS, sugerir na abertura o primeiro dia com espaço para o serviço escolhido e alertar quando o dia ou o espaço físico da oficina atingirem o limite configurado. O técnico acompanha a agenda pela web, só para leitura, com atualização em tempo real. | Importante |
| **RF09** | Emissão de Laudo e Orçamento | O sistema deve permitir discriminar itens de mão de obra técnica e peças substituídas, totalizando valores com descontos opcionais. | Essencial |
| **RF10** | Integração com WhatsApp | O sistema deve gerar links e mensagens pré-formatadas para envio do orçamento e aviso de máquina pronta diretamente ao WhatsApp do cliente. | Importante |
| **RF11** | Portal Público de Consulta | O sistema deve disponibilizar página pública responsiva onde o cliente visualiza o status e laudo da sua OS mediante `Número da OS + 4 últimos dígitos do celular cadastrado` (RN07). | Essencial |
| **RF12** | Checkout Sandbox de Pagamento | O sistema deve simular recebimentos via PIX dinâmico (QR Code) e cartão de crédito via API Sandbox do Mercado Pago. | Desejável |
| **RF13** | Emissão de Termo de Garantia | O sistema deve gerar comprovante digital de entrega e termo de garantia de 90 dias com base no art. 26 do CDC. | Importante |
| **RF14** | Histórico por Número de Série | O sistema deve permitir consultar todo o histórico pregresso de manutenções e peças trocadas de uma máquina específica pelo número de série. | Importante |

---

## 2. Requisitos Não-Funcionais (RNF)

| Código | Categoria | Critério Técnico Mensurável |
|---|---|---|
| **RNF01** | Desempenho e Leveza | A versão desktop de bancada (Tauri v2) deve operar consumindo menos de 50MB de memória RAM. |
| **RNF02** | Tempo de Resposta | Requisições de consulta pública no portal devem responder em menos de 800 milissegundos sob rede móvel 4G. |
| **RNF03** | Usabilidade e Responsividade | A interface web deve ser responsiva (Tailwind CSS), adaptando-se perfeitamente de telas de smartphones (360px) a monitores Full HD (1920px). |
| **RNF04** | Segurança e Privacidade | A consulta pública de OS deve validar conjuntamente o Código da OS e os 4 últimos dígitos do celular do cliente (RN07), limitar as tentativas (máx. 5 por IP a cada 15 minutos) e responder com mensagem genérica, prevenindo enumeração de dados de terceiros. As tabelas devem ter Row Level Security ativo no Supabase. |
| **RNF05** | Disponibilidade e Persistência | Os dados devem ser armazenados em banco relacional PostgreSQL em nuvem (Supabase) com redundância e backups gerenciados. |
| **RNF06** | Manutenibilidade e Tipagem | O frontend e os adaptadores de dados devem ser construídos estritamente em TypeScript com tipagem estrita (*strict mode*). |
