# Portal do cliente

Página web simples em que o cliente da oficina acompanha a OS pelo celular, informando o número da OS e os 4 últimos dígitos do celular (CSU08, RF11, RN07). Lê o mesmo banco central (Supabase) que o app do balcão, só pela função `consultar_os_publica`.

| Comando (na raiz) | O que faz |
|---|---|
| `npm run dev:portal` | Abre o portal em http://localhost:5173 |
| `npm run build -w @costuraos/portal` | Gera os arquivos estáticos em `dist/` (publicados na Vercel) |
