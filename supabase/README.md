# Banco de dados (Supabase)

O banco é **um só, na nuvem**: o app desktop do balcão e o portal do cliente leem e gravam no mesmo projeto Supabase.

## Migrações

Cada mudança no banco é um arquivo novo em `migrations/`, com o nome `AAAAMMDDHHMMSS_descricao.sql`. **Nunca edite uma migração que já foi aplicada**: crie outra.

| Arquivo | O que faz |
|---|---|
| `20261120000000_schema_inicial.sql` | As 7 tabelas, índices, RLS e a função `consultar_os_publica` (cópia de `docs/04-banco-dados/schema.sql`) |
| `20261121193000_realtime_ordens_servico.sql` | Liga o tempo real (Realtime) na tabela `ordens_servico`, para a agenda do técnico (RF08) se atualizar sozinha |
| `20261121200000_catalogo_servicos_agenda.sql` | Catálogo de serviços, configuração da oficina, serviço e duração prevista na OS e as funções da agenda (`ocupacao_bancada`, `sugerir_dia_bancada`, `lotacao_oficina`). Veja a ADR-006 |
| `20261129000000_rate_limit_portal_publico.sql` | Limite de tentativas inválidas na consulta pública do portal |
| `20261129150000_cadastro_operadores_convite.sql` | Perfis de operadores e cadastro com código de convite |
| `20261129170000_disponibilidade_publica_bancada.sql` | Disponibilidade pública da bancada para a agenda online |
| `20261130200000_acesso_por_operador_autorizado.sql` | Só operadores autorizados acessam os dados, com o convite conferido no banco. Veja a ADR-009 |
| `20261130230000_simulador_cenario_demonstracao.sql` | Simulador temporário com trava de configuração |
| `20261201033032_abrir_pedido_aprovado.sql` | Abertura transacional com orçamento, conferência e histórico |
| `20261201033641_ocupacao_servicos_multidia.sql` | Distribuição de carga por várias jornadas na agenda interna e pública |
| `20261201093623_expandir_tipos_maquina.sql` | Aceita sete novos tipos de máquina e preserva os cadastros existentes |

Aplique a expansão dos tipos antes de distribuir a versão que os oferece no cadastro. A migração foi validada em PostgreSQL local, em um banco novo e em outro com o esquema anterior e dados de demonstração. Os dois aceitaram os 14 tipos em inclusão e edição e recusaram um tipo inválido. Os cadastros de demonstração foram preservados.

## Quem tem acesso

Estar autenticado não basta: a conta precisa estar autorizada (`perfis_operadores.autorizado`). Ela é autorizada no cadastro quando o convite confere. Para liberar uma conta à mão (a primeira de um banco novo, ou alguém que se cadastrou por uma versão antiga), confira o e-mail e rode no SQL Editor:

```sql
UPDATE perfis_operadores SET autorizado = true WHERE email = 'pessoa@exemplo.com';
```

Para tirar o acesso de alguém, use `autorizado = false`.

## Dados de demonstração

`seed/demo.sql` cria clientes, máquinas e OS fictícios, com datas a partir do dia em que roda, para testar as telas e para a apresentação. Pode rodar de novo quando quiser: ele apaga a demonstração anterior e recria tudo. `seed/remover-demo.sql` apaga só esses registros (ids que começam com `de000000`, OS de 9001 a 9009). Para ver no portal: `OS-2026-9001` com os dígitos `1234`.

## Como aplicar

- **Pelo painel:** Supabase → SQL Editor → cole o arquivo e execute.
- **Pela CLI (opcional):** `npx supabase link --project-ref <ref>` e depois `npx supabase db push`.

Só o Guilherme e o Lucas (backend) aplicam migrações no projeto compartilhado. Quem precisar de mudança no banco abre o PR com a migração e avisa no card do Trello.

## Regra de ouro

Mudou o banco? Atualize no mesmo PR:

1. a migração nova em `migrations/`;
2. os tipos em `packages/shared/src/domain/`;
3. o `docs/04-banco-dados/dicionario-de-dados.md` e, se mudar a estrutura, o DER.

## Simulador de demonstração (temporário)

O botão **Simulador** do aplicativo chama `montar_cenario_demonstracao()`, que **apaga clientes, máquinas e ordens** e recria o cenário de `seed/demo.sql` (ADR-011). Ele só funciona com a trava ligada. Antes de a oficina usar dados reais, desligue no SQL Editor:

```sql
UPDATE configuracao_oficina SET permite_simulador = false WHERE id = 1;
```
