import { createSupabaseClient } from "@costuraos/shared";

// Cliente único do banco central. Importe daqui; não crie outro cliente nas telas.
export const supabase = createSupabaseClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);
