# App do balcão (desktop)

Aplicativo que o atendente usa na oficina: Tauri v2 (Rust) com React + TypeScript. Roda na raiz do repositório:

| Comando | O que faz |
|---|---|
| `npm run dev:desktop` | Abre o app numa janela nativa |
| `npm run dev:desktop:web` | Abre só a interface no navegador (http://localhost:1420) |
| `npm run build:desktop` | Gera o instalador local (sem assinatura de atualização) |

## Estrutura

```
src/
  features/<modulo>/   telas de cada módulo (dono de cada pasta no TEAM.md)
  components/          componentes visuais reaproveitáveis (design system)
  application/         regras de negócio e casos de uso, sem React
  infrastructure/      Supabase, atualização automática e outros adaptadores
  lib/                 utilitários
  routes.tsx           uma rota por módulo
src-tauri/             lado nativo em Rust (comandos, plugins, configuração do app)
```

Tipos do domínio e o cliente do Supabase vêm de `@costuraos/shared`.
