/// <reference types="vite/client" />

// Versão do app (apps/desktop/package.json), injetada pelo vite.config.ts.
declare const __APP_VERSION__: string;

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  // Endereço público do portal do cliente, usado nas mensagens do WhatsApp (CSU07).
  readonly VITE_PORTAL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
