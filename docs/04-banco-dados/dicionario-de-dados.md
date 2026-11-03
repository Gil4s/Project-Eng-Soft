# Dicionário de Dados — CosturaOS

> **Banco de Dados:** PostgreSQL 15+ (Gerenciado via Supabase)  
> **Script DDL Oficial:** [`schema.sql`](schema.sql)

---

## 1. Tabela: `clientes`
Armazena os dados dos proprietários das máquinas de costura e bordar.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `nome` | `VARCHAR(150)` | NÃO | — | Nome completo do cliente. |
| `telefone` | `VARCHAR(20)` | NÃO | — | Telefone fixo ou celular com DDD. |
| `whatsapp` | `VARCHAR(20)` | NÃO | — | Número com WhatsApp para disparo de mensagens e laudos. |
| `cpf_cnpj` | `VARCHAR(20)` | SIM | — | CPF ou CNPJ para emissão de recibo/garantia. |
| `endereco` | `TEXT` | SIM | — | Endereço residencial ou comercial opcional. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | `NOW()` | Carimbo de criação. |
| `atualizado_em`| `TIMESTAMPTZ` | NÃO | `NOW()` | Carimbo de última alteração. |

---

## 2. Tabela: `equipamentos`
Catálogo de máquinas de costura vinculadas a cada cliente.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `cliente_id` | `UUID` | NÃO | — | FK para `clientes.id`. |
| `tipo_maquina` | `VARCHAR(50)` | NÃO | — | Doméstica mecânica, eletrônica, reta industrial, overlock, bordadeira. |
| `marca` | `VARCHAR(80)` | NÃO | — | Fabricante (Singer, Brother, Janome, Elgin, Siruba, Sun Special). |
| `modelo` | `VARCHAR(80)` | NÃO | — | Modelo comercial (ex: Facilita Pro 4423, PE810L). |
| `numero_serie` | `VARCHAR(100)` | SIM | — | Chassi gravado na carcaça. |
| `estado_conservacao` | `TEXT` | SIM | — | Arranhões, partes quebradas ou oxidação prévia. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | `NOW()` | Data de cadastro. |

---

## 3. Tabela: `ordens_servico`
Entidade central do sistema.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `numero_os` | `VARCHAR(30)` | NÃO | — | Identificador amigável e único (ex: `OS-2026-0042`). |
| `cliente_id` | `UUID` | NÃO | — | FK para `clientes.id`. |
| `equipamento_id` | `UUID` | NÃO | — | FK para `equipamentos.id`. |
| `status` | `VARCHAR(30)` | NÃO | `'recebida'` | Status operacional da OS. |
| `classificacao_tempo` | `VARCHAR(30)`| NÃO | — | `rapido_40min` ou `complexo_4h`. Sem padrão: a triagem é obrigatória na abertura (RN02). |
| `defeito_relatado` | `TEXT` | NÃO | — | Relato do cliente no balcão. |
| `laudo_tecnico` | `TEXT` | SIM | — | Diagnóstico mecânico emitido pelo técnico. |
| `data_entrada` | `TIMESTAMPTZ` | NÃO | `NOW()` | Data de abertura. |
| `previsao_entrega` | `TIMESTAMPTZ` | SIM | — | Data prevista de conclusão. |
| `data_conclusao` | `TIMESTAMPTZ` | SIM | — | Data em que a máquina ficou pronta. |
| `valor_total` | `NUMERIC(10,2)`| NÃO | `0.00` | Valor final discriminado. |

---

## 4. Tabela: `checklists_acessorios`
Relação biunívoca com `ordens_servico`. Garante segurança contra perdas e extravios.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `ordem_servico_id` | `UUID` | NÃO | — | FK e Unique para `ordens_servico.id`. |
| `pedal_eletrico` | `BOOLEAN` | NÃO | `false` | Acompanha pedal de velocidade. |
| `cabo_forca` | `BOOLEAN` | NÃO | `false` | Acompanha cabo de alimentação AC. |
| `caixa_bobina` | `BOOLEAN` | NÃO | `false` | Acompanha caixa de bobina na lançadeira. |
| `quantidade_bobinas` | `INT` | NÃO | `0` | Número de carretilhas/bobinas plásticas ou metálicas. |
| `calcador_instalado` | `BOOLEAN` | NÃO | `true` | Sapata de costura reta/zigue-zague acoplada. |
| `calcadores_adicionais` | `TEXT` | SIM | — | Calcador de zíper invisível, caseado, bainha enrolada. |
| `bastidores_bordar` | `TEXT` | SIM | — | Medidas dos bastidores (ex: 10x10cm, 13x18cm). |
| `outros_itens` | `TEXT` | SIM | — | Linhas especiais, retalhos de teste, agulhas extras. |
| `conferido_entrada_em` | `TIMESTAMPTZ` | NÃO | `NOW()` | Carimbo da conferência de entrada. |
| `conferido_devolucao_em`| `TIMESTAMPTZ` | SIM | — | Carimbo da conferência de saída/devolução. |
