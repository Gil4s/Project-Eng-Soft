import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import process from "node:process";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const host = process.env.TAURI_DEV_HOST;

// A versão do app vem do package.json, a mesma que o Tauri usa no instalador e no updater.
const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as {
  version: string;
};

// https://vite.dev/config/
export default defineConfig(() => ({
  plugins: [react(), tailwindcss()],
  define: { __APP_VERSION__: JSON.stringify(version) },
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
    fs: { allow: ["../.."] },
    // 3. não observar src-tauri
    watch: { ignored: ["**/src-tauri/**"] },
  },
}));
