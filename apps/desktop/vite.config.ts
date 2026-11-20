import { fileURLToPath, URL } from "node:url";
import process from "node:process";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const host = process.env.TAURI_DEV_HOST;

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },

  // Opções para o Tauri, só usadas em `tauri dev` e `tauri build`:
  // 1. não esconder os erros do Rust
  clearScreen: false,
  // 2. o Tauri espera uma porta fixa; falha se ela estiver ocupada
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: "ws", host, port: 1421 } : undefined,
    // 3. não observar src-tauri
    watch: { ignored: ["**/src-tauri/**"] },
  },
}));
