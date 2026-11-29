import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type { SupabaseClient };

// Os dois apps usam o mesmo banco central. Cada app lê a URL e a chave anon do próprio .env.
export function createSupabaseClient(url: string | undefined, anonKey: string | undefined): SupabaseClient {
  if (!url || !anonKey) {
    throw new Error(
      "Supabase não configurado: copie .env.example para .env e preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.",
    );
  }
  return createClient(url, anonKey);
}
