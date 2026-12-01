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
| `tipo_maquina` | `VARCHAR(50)` | NÃO | — | Um dos códigos listados abaixo. |
| `marca` | `VARCHAR(80)` | NÃO | — | Fabricante (Singer, Brother, Janome, Elgin...). |
| `modelo` | `VARCHAR(80)` | NÃO | — | Modelo comercial. |
| `numero_serie` | `VARCHAR(100)` | SIM | — | Número gravado na carcaça; base do histórico por máquina (RF14). |
| `estado_conservacao` | `TEXT` | SIM | — | Avarias e desgaste já existentes na entrada. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | agora | Data de cadastro. |

Tipos aceitos em `tipo_maquina`:

- Domésticas: `domestica_mecanica`, `domestica_eletronica`.
- Industriais: `industrial_reta`, `industrial_zigue_zague`, `industrial_transporte_duplo_triplo`.
- Outros tipos específicos: `overlock_interlock`, `galoneira`, `caseadeira`, `botoneira`, `travete`, `ponto_invisivel`, `bordadeira_computadorizada`, `quilting`.
- Tipo genérico: `outra`.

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
| `servico_id` | `UUID` | NÃO | — | FK para `servicos.id` (`ON DELETE RESTRICT`). Serviço escolhido na triagem (RN02). |
| `classificacao_tempo` | `VARCHAR(30)` | NÃO | — | `rapido_40min` ou `complexo_4h`. Copiada do serviço pelo gatilho `trg_os_triagem_pelo_servico`. |
| `duracao_prevista_min` | `INT` | NÃO | duração do serviço | Minutos de bancada previstos. Vem do serviço quando não é informada; o operador pode ajustar. Soma na agenda (RF08). |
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

**Agenda:** a OS entra na agenda no dia da `previsao_entrega` (no fuso da oficina) enquanto o status for `recebida`, `diagnostico`, `aguardando_aprovacao`, `em_bancada` ou `aguardando_peca`.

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
| `servico_id` | `UUID` | SIM | — | FK para `servicos.id` (`ON DELETE SET NULL`). Preenchido quando o item vem do catálogo (preço sugerido). |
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

---

## 8. Tabela: `servicos`
Catálogo de serviços da oficina (RF06, RN02, ADR-006). A oficina cadastra, ajusta e desativa os serviços. Um serviço já usado em alguma OS não pode ser apagado, só desativado.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `UUID` | NÃO | `uuid_generate_v4()` | Chave primária. |
| `nome` | `VARCHAR(100)` | NÃO | — | Nome único do serviço (ex.: "Troca de motor"). |
| `classificacao_tempo` | `VARCHAR(30)` | NÃO | — | Modalidade de triagem: `rapido_40min` ou `complexo_4h`. |
| `duracao_minutos` | `INT` | NÃO | — | Duração estimada de bancada, maior que zero. |
| `preco_base` | `NUMERIC(10,2)` | NÃO | `0.00` | Preço sugerido para o orçamento. |
| `ativo` | `BOOLEAN` | NÃO | `true` | Serviço inativo não pode ser usado em OS nova. |
| `criado_em` | `TIMESTAMPTZ` | NÃO | agora | Data de cadastro. |

A migração cadastra seis serviços iniciais, tirados dos exemplos da RN02, com preço zerado para a oficina preencher.

---

## 9. Tabela: `configuracao_oficina`
Linha única (`id = 1`) com a capacidade da bancada (RN05). Pode ser lida e alterada, mas não apagada. Com várias oficinas, vira uma linha por oficina (ADR-007).

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `SMALLINT` | NÃO | `1` | Chave primária, sempre 1. |
| `capacidade_diaria_min` | `INT` | NÃO | `480` | Minutos de bancada por dia de funcionamento (8 h). |
| `limite_maquinas_simultaneas` | `INT` | NÃO | `8` | Máquinas que cabem na oficina ao mesmo tempo. |
| `dias_funcionamento` | `SMALLINT[]` | NÃO | `{1,2,3,4,5,6}` | Dias da semana em que a bancada funciona (1 = segunda ... 7 = domingo). |
| `fuso_horario` | `VARCHAR(50)` | NÃO | `'America/Fortaleza'` | Fuso usado para saber o dia de cada OS. |
| `permite_simulador` | `BOOLEAN` | NÃO | `false` | Trava do simulador de demonstração (ADR-011). Ligada só quando o banco não tem clientes fora da demonstração. |
| `atualizado_em` | `TIMESTAMPTZ` | NÃO | agora | Data da última alteração. |

---

## 10. Tabela: `portal_tentativas_consulta`
Controle interno de tentativas inválidas no portal público (RNF04). Possui RLS ativo sem políticas públicas e acesso revogado para `anon` e `authenticated`: apenas a função `SECURITY DEFINER` `consultar_os_publica` lê e grava registros.

| Coluna | Tipo | Nulo? | Padrão | Descrição |
|---|---|---|---|---|
| `id` | `BIGSERIAL` | NÃO | sequência | Chave primária. |
| `ip_hash` | `TEXT` | NÃO | — | Hash MD5 do IP de origem da requisição (sem armazenar o IP em texto claro). |
| `criado_em` | `TIMESTAMPTZ` | NÃO | agora | Momento da tentativa inválida (limpeza automática após 1 hora). |

---

## 11. Tabelas de Cadastro de Operadores (`perfis_operadores`, `convites_cadastro`, `convite_tentativas`)
Suportam a tela de cadastro com código de convite da oficina e confirmação por e-mail (RF01 / RNF04).

- `perfis_operadores` (`user_id`, `nome`, `email`, `criado_em`, `autorizado`): preenchida por gatilho em `auth.users`. `autorizado` (`BOOLEAN`, padrão `false`) só fica verdadeiro quando o cadastro traz o convite ativo, ou quando o responsável libera a conta pelo SQL Editor. Cada conta lê o próprio perfil, operadores leem todos e ninguém altera pela API.
- `convites_cadastro` (`id`, `codigo_hash`, `rotulo`, `ativo`, `criado_em`, `atualizado_em`): tabela privada (sem acesso público/direto) com hash SHA-256 do código de convite ativo.
- `convite_tentativas` (`id`, `ip_hash`, `tentado_em`): tabela privada de rate limit. Na conferência prévia são 5 códigos inválidos por IP a cada 15 minutos; no cadastro, 10 no total (linhas com `ip_hash = 'cadastro'`).

---

## Funções do banco

`consultar_os_publica`, `disponibilidade_publica_bancada` e `validar_convite_cadastro` são públicas. As demais exigem usuário autenticado e só entregam dados a operadores autorizados (ADR-009).

**Regra de acesso (RLS):** todas as tabelas exigem `eh_operador()`. Uma conta sem autorização não lê nem altera dados da oficina.

| Função | Retorno | O que faz |
|---|---|---|
| `consultar_os_publica(p_numero_os, p_ultimos4)` | linhas | Portal do cliente (RN07 / RNF04): status, máquina, laudo e previsão, sem dados pessoais, limitando a 5 tentativas inválidas por IP a cada 15 minutos. |
| `disponibilidade_publica_bancada(p_dias)` | linhas por dia | Agenda online pública (RF08 / RNF04): nível de lotação por dia (`livre`, `parcial`, `lotado`, `fechado`) e disponibilidade para serviços rápido/complexo, sem dados pessoais. |
| `validar_convite_cadastro(p_codigo)` | `BOOLEAN` | Valida o código de convite da oficina antes do cadastro no Supabase Auth, com limite de 5 tentativas inválidas por IP a cada 15 minutos. |
| `status_convite_cadastro()` | 1 linha | Retorna metadados do convite ativo (`ativo`, `rotulo`, `atualizado_em`) para operadores autorizados sem expor o segredo. |
| `eh_operador()` | `BOOLEAN` | Diz se a conta autenticada está autorizada. É a condição de todas as políticas RLS. |
| `montar_cenario_demonstracao()` | `JSONB` | Simulador (ADR-011, temporário): apaga clientes, máquinas e ordens e recria o cenário de demonstração. Só operador autorizado, e só com `configuracao_oficina.permite_simulador` ligado. |
| `registrar_perfil_operador()` | gatilho | Cria o perfil no cadastro e autoriza a conta somente se o convite conferir. |
| `descartar_convite_dos_metadados()` | gatilho | Remove o convite dos metadados da conta, para ele não ir para o token de acesso. |
| `definir_convite_cadastro(p_novo_codigo, p_rotulo)` | `TIMESTAMPTZ` | Redefine o código de convite da oficina (mínimo 6 caracteres, diferente do inicial) pela tela Serviços > Configurações. Só operadores autorizados. |
| `ocupacao_bancada(p_inicio, p_dias)` | linhas por dia | Agenda (RF08): OS agendadas, minutos ocupados, capacidade, minutos livres e se o dia lotou. Distribui serviços longos pelas jornadas de trabalho até o prazo. Padrão de 14 dias a partir de hoje. |
| `sugerir_dia_bancada(p_duracao_min, p_a_partir)` | `DATE` | Primeiro prazo viável dentro dos próximos 90 dias, considerando jornadas consecutivas de funcionamento. |
| `lotacao_oficina()` | 1 linha | Espaço físico (RN05): máquinas ainda na oficina, limite e se passou do limite. |
| `abrir_pedido_aprovado` | `JSONB` | Abre a OS com orçamento aprovado e grava itens, acessórios e histórico na mesma transação. O identificador do formulário torna o reenvio idempotente. |
| `preencher_triagem_pelo_servico()` | gatilho | Copia do serviço a modalidade e, se faltar, a duração da OS (RN02). |
