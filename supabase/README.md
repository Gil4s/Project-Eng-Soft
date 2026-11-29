# Banco de dados (Supabase)

O banco é **um só, na nuvem**: o app desktop do balcão e o portal do cliente leem e gravam no mesmo projeto Supabase.

## Migrações

Cada mudança no banco é um arquivo novo em `migrations/`, com o nome `AAAAMMDDHHMMSS_descricao.sql`. **Nunca edite uma migração que já foi aplicada**: crie outra.

| Arquivo | O que faz |
|---|---|
| `20261120000000_schema_inicial.sql` | As 7 tabelas, índices, RLS e a função `consultar_os_publica` (cópia de `docs/04-banco-dados/schema.sql`) |
| `20261121193000_realtime_ordens_servico.sql` | Liga o tempo real (Realtime) na tabela `ordens_servico`, para a agenda do técnico (RF08) se atualizar sozinha |
| `20261121200000_catalogo_servicos_agenda.sql` | Catálogo de serviços, configuração da oficina, serviço e duração prevista na OS e as funções da agenda (`ocupacao_bancada`, `sugerir_dia_bancada`, `lotacao_oficina`). Veja a ADR-006 |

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
