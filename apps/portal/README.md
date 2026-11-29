# Portal do cliente

Página web pública e mobile-first em que o cliente da oficina acompanha a OS pelo celular, informando o número da OS e os 4 últimos dígitos do celular (CSU08, RF11, RN07, RNF02–RNF04). Lê o mesmo banco central (Supabase) que o app do balcão, somente leitura pela RPC `consultar_os_publica`.

## Configuração local

Copie `.env.example` para `.env` dentro de `apps/portal/` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (chave pública `anon`).

## Pré-preenchimento por link (WhatsApp — CSU07)

O portal aceita o parâmetro de consulta `?os=<NUMERO_OS>` (ex.: `/?os=OS-2026-9001`) para pré-preencher o campo do número da OS; o cliente ainda precisa informar os 4 últimos dígitos do celular (RN07).

| Comando (na raiz) | O que faz |
|---|---|
| `npm run dev:portal` | Abre o portal em http://localhost:5173 |
| `npm run build -w @costuraos/portal` | Gera os arquivos estáticos em `dist/` (publicados na Vercel) |
| `npm run test` | Executa os testes unitários e de interface (`consultarOs.test.ts` e `App.test.tsx`) |
