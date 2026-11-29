import type { SupabaseClient } from "@costuraos/shared";
import { getSupabaseClient } from "./supabase";

const RESPONSAVEL_PADRAO = "Atendente do balcão";

// Identifica o responsável autenticado para gravar em historico_status.responsavel.
export async function obterResponsavelAtual(client: SupabaseClient = getSupabaseClient()): Promise<string> {
  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) return RESPONSAVEL_PADRAO;
    return data.user.email?.trim() || data.user.id || RESPONSAVEL_PADRAO;
  } catch {
    return RESPONSAVEL_PADRAO;
  }
}

// Normaliza relações retornadas pelo PostgREST (objeto único ou array de 1 elemento).
export function extrairRelacao<T>(valor: T | T[] | null | undefined): T | null {
  if (!valor) return null;
  return Array.isArray(valor) ? (valor[0] ?? null) : valor;
}

export function formatarNomeMaquina(
  equipamento: { marca?: string | null; modelo?: string | null } | null,
): string {
  if (!equipamento) return "Máquina sem identificação";
  const texto = [equipamento.marca, equipamento.modelo].filter(Boolean).join(" ").trim();
  return texto || "Máquina sem identificação";
}
