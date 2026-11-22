import { createSupabaseClient } from "@costuraos/shared";
import type { SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

// Cliente único do banco central inicializado sob demanda para não quebrar a tela sem .env.
export function getSupabaseClient(): SupabaseClient {
  if (!cliente) {
    cliente = createSupabaseClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
  }
  return cliente;
}

export interface RespostaRpcConsultaOS {
  data: unknown;
  error: { message: string } | null;
}

export type ExecutorRpcConsultaOS = (numeroOs: string, ultimos4: string) => Promise<RespostaRpcConsultaOS>;

// Consulta pública somente leitura via RPC SECURITY DEFINER (RN07, RNF04).
export async function executarConsultaOsRpc(
  numeroOs: string,
  ultimos4: string,
): Promise<RespostaRpcConsultaOS> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("consultar_os_publica", {
    p_numero_os: numeroOs,
    p_ultimos4: ultimos4,
  });

  return {
    data,
    error: error ? { message: error.message } : null,
  };
}
