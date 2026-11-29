import type { Cliente } from "@costuraos/shared";
import { supabase } from "@/infrastructure/supabase";
import { onlyDigits } from "@/lib/format";
import type { NovoCliente } from "./clienteSchema";

const LIMIT = 50;

// Busca por nome, telefone, WhatsApp ou CPF/CNPJ (RF02). Sem texto, lista os mais recentes.
export async function searchClientes(term: string): Promise<Cliente[]> {
  // Vírgula, parênteses e curingas têm significado no filtro `or` do Supabase: tira antes de usar.
  const text = term.trim().replace(/[,()%*\\]/g, "");

  let query = supabase.from("clientes").select("*").limit(LIMIT);

  if (text === "") {
    query = query.order("criado_em", { ascending: false });
  } else {
    // Telefones são salvos só com dígitos; por isso a busca numérica usa a versão sem máscara.
    const digits = onlyDigits(text);
    const filters = [`nome.ilike.%${text}%`];
    if (digits !== "") {
      filters.push(`telefone.ilike.%${digits}%`, `whatsapp.ilike.%${digits}%`, `cpf_cnpj.ilike.%${digits}%`);
    }
    query = query.or(filters.join(",")).order("nome");
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Cliente[];
}

export async function createCliente(novo: NovoCliente): Promise<Cliente> {
  const { data, error } = await supabase.from("clientes").insert(novo).select().single();
  if (error) throw error;
  return data as Cliente;
}
