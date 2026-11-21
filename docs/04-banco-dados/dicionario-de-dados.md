# Dicionário de Dados — CosturaOS

> **Banco de Dados:** PostgreSQL 15+ (Gerenciado via Supabase)  
> **Script DDL Oficial:** [`schema.sql`](schema.sql)  
> **Convenções:** chaves primárias `id` do tipo `UUID` geradas por `uuid_generate_v4()`; datas em `TIMESTAMPTZ` (UTC); todas as tabelas com Row Level Security restrito a operadores autenticados.

---

## 1. Tabela: `clientes`
Proprietários das máquinas de costura e bordar.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `nome` | `VARCHAR(150)` | NÃO | — | Nome completo do cliente. |
| `telefone` | `VARCHAR(20)` | NÃO | — | Telefone fixo ou celular com DDD. |
| `whatsapp` | `VARCHAR(20)` | NÃO | — | Celular com WhatsApp; os 4 últimos dígitos validam a consulta pública (RN07). |
| `cpf_cnpj` | `VARCHAR(20)` | SIM | — | CPF ou CNPJ para recibo e garantia. |
| `endereco` | `TEXT` | SIM | — | Endereço opcional. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | agora | Data de cadastro. |
| `atualizado_em` | `TIMESTAMPTZ` | NÃO | agora | Data da última alteração. |

---

## 2. Tabela: `equipamentos`
Máquinas vinculadas a cada cliente.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `cliente_id` | `UUID` | NÃO | — | FK para `clientes.id` (`ON DELETE RESTRICT`). |
| `tipo_maquina` | `VARCHAR(50)` | NÃO | — | `domestica_mecanica`, `domestica_eletronica`, `industrial_reta`, `overlock_interlock`, `galoneira`, `bordadeira_computadorizada` ou `outra`. |
| `marca` | `VARCHAR(80)` | NÃO | — | Fabricante (Singer, Brother, Janome, Elgin...). |
| `modelo` | `VARCHAR(80)` | NÃO | — | Modelo comercial. |
| `numero_serie` | `VARCHAR(100)` | SIM | — | Número gravado na carcaça; base do histórico por máquina (RF14). |
| `estado_conservacao` | `TEXT` | SIM | — | Avarias e desgaste já existentes na entrada. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | agora | Data de cadastro. |

---

## 3. Tabela: `ordens_servico`
Entidade central do sistema.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `numero_os` | `VARCHAR(30)` | NÃO | — | Identificador amigável e único (ex.: `OS-2026-0042`). |
| `cliente_id` | `UUID` | NÃO | — | FK para `clientes.id` (cliente que solicitou o serviço). |
| `equipamento_id` | `UUID` | NÃO | — | FK para `equipamentos.id`. |
| `status` | `VARCHAR(30)` | NÃO | `'recebida'` | `recebida`, `diagnostico`, `aguardando_aprovacao`, `em_bancada`, `aguardando_peca`, `pronta`, `entregue` ou `recusada`. |
| `classificacao_tempo` | `VARCHAR(30)` | NÃO | — | `rapido_40min` ou `complexo_4h`. Sem padrão: a triagem é obrigatória (RN02). |
| `defeito_relatado` | `TEXT` | NÃO | — | Relato do cliente no balcão. |
| `laudo_tecnico` | `TEXT` | SIM | — | Diagnóstico do técnico. |
| `data_entrada` | `TIMESTAMPTZ` | NÃO | agora | Data de abertura. |
| `previsao_entrega` | `TIMESTAMPTZ` | SIM | — | Data prevista de conclusão. |
| `data_conclusao` | `TIMESTAMPTZ` | SIM | — | Data em que a máquina ficou pronta. |
| `valor_servicos` | `NUMERIC(10,2)` | NÃO | `0.00` | Soma da mão de obra. |
| `valor_pecas` | `NUMERIC(10,2)` | NÃO | `0.00` | Soma das peças. |
| `valor_desconto` | `NUMERIC(10,2)` | NÃO | `0.00` | Desconto concedido. |
| `valor_total` | `NUMERIC(10,2)` | NÃO | `0.00` | Serviços + peças − desconto. |
| `atualizado_em` | `TIMESTAMPTZ` | NÃO | agora | Data da última alteração. |

**Tempo real:** a tabela está na publicação `supabase_realtime`. A agenda do técnico (RF08), que é só de leitura, recebe cada mudança na hora. Os eventos respeitam o RLS, então só chegam a usuário autenticado.

---

## 4. Tabela: `checklists_acessorios`
Relação 1:1 com `ordens_servico`. Registra o que o cliente deixou e a conferência na devolução.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `ordem_servico_id` | `UUID` | NÃO | — | FK única para `ordens_servico.id` (`ON DELETE CASCADE`). |
| `pedal_eletrico` | `BOOLEAN` | NÃO | `false` | Deixou o pedal. |
| `cabo_forca` | `BOOLEAN` | NÃO | `false` | Deixou o cabo de força. |
| `caixa_bobina` | `BOOLEAN` | NÃO | `false` | Deixou a caixa de bobina. |
| `quantidade_bobinas` | `INT` | NÃO | `0` | Bobinas avulsas deixadas. |
| `calcador_instalado` | `BOOLEAN` | NÃO | `true` | Calcador padrão acoplado. |
| `calcadores_adicionais` | `TEXT` | SIM | — | Calcadores extras (zíper, caseado, bainha...). |
| `bastidores_bordar` | `TEXT` | SIM | — | Bastidores e medidas (ex.: 10x10 cm). |
| `outros_itens` | `TEXT` | SIM | — | Linhas, agulhas extras, retalhos de teste. |
| `conferido_entrada_em` | `TIMESTAMPTZ` | NÃO | agora | Conferência na entrada (RN01). |
| `conferido_devolucao_em` | `TIMESTAMPTZ` | SIM | — | Conferência na devolução (RN01); preenchida na entrega. |

---

## 5. Tabela: `itens_servico_peca`
Itens do orçamento: mão de obra e peças.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `ordem_servico_id` | `UUID` | NÃO | — | FK para `ordens_servico.id` (`ON DELETE CASCADE`). |
| `tipo` | `VARCHAR(20)` | NÃO | — | `servico` ou `peca`. |
| `descricao` | `VARCHAR(150)` | NÃO | — | Ex.: "Regulagem de lançadeira", "Correia dentada". |
| `quantidade` | `INT` | NÃO | `1` | Quantidade. |
| `valor_unitario` | `NUMERIC(10,2)` | NÃO | — | Preço unitário. |
| `subtotal` | `NUMERIC(10,2)` | NÃO | — | Quantidade × valor unitário. |

---

## 6. Tabela: `historico_status`
Auditoria de cada mudança de status da OS.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `ordem_servico_id` | `UUID` | NÃO | — | FK para `ordens_servico.id` (`ON DELETE CASCADE`). |
| `status_anterior` | `VARCHAR(30)` | SIM | — | Status antes da mudança (vazio na abertura). |
| `status_novo` | `VARCHAR(30)` | NÃO | — | Status depois da mudança. |
| `observacao` | `TEXT` | SIM | — | Comentário do técnico. |
| `responsavel` | `VARCHAR(100)` | NÃO | — | Operador que fez a mudança. |
| `data_mudanca` | `TIMESTAMPTZ` | NÃO | agora | Momento da mudança. |

---

## 7. Tabela: `pagamentos`
Recebimentos da OS (dinheiro no balcão ou PIX/cartão no Sandbox do Mercado Pago).

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `ordem_servico_id` | `UUID` | NÃO | — | FK para `ordens_servico.id` (`ON DELETE RESTRICT`). |
| `metodo` | `VARCHAR(30)` | NÃO | — | `pix`, `cartao_credito`, `cartao_debito` ou `dinheiro`. |
| `status` | `VARCHAR(30)` | NÃO | `'pendente'` | `pendente`, `aprovado`, `recusado` ou `reembolsado`. |
| `id_gateway_sandbox` | `VARCHAR(100)` | SIM | — | Identificador retornado pelo Mercado Pago (vazio em dinheiro). |
| `valor` | `NUMERIC(10,2)` | NÃO | — | Valor recebido. |
| `data_pagamento` | `TIMESTAMPTZ` | NÃO | agora | Data do registro do pagamento. |
