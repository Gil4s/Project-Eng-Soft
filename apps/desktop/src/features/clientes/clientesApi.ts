import type { Cliente } from "@costuraos/shared";
import { supabase } from "@/infrastructure/supabase";
import { onlyDigits } from "@/lib/format";
import type { NovoCliente } from "./clienteSchema";

const LIMIT = 100;

// Busca por nome, telefone, WhatsApp ou CPF/CNPJ (RF02). Sem texto, lista os mais recentes.
// Suporta telefones gravados com ou sem máscara (ex.: "(84) 99812-1234" ou "84998121234").
export async function searchClientes(term: string): Promise<Cliente[]> {
  const texto = term.trim();
  const { data, error } = await supabase
    .from("clientes")
    .select("*")
    .order("criado_em", { ascending: false })
    .limit(LIMIT);

  if (error) throw error;
  const lista = (data ?? []) as Cliente[];
  if (texto === "") return lista;

  const textoLower = texto.toLowerCase();
  const digitosBusca = onlyDigits(texto);

  return lista
    .filter((cliente) => {
      if (cliente.nome.toLowerCase().includes(textoLower)) return true;
      if (cliente.endereco?.toLowerCase().includes(textoLower)) return true;
      if (digitosBusca !== "") {
        const camposNumericos = [cliente.telefone, cliente.whatsapp, cliente.cpf_cnpj ?? ""];
        return camposNumericos.some((campo) => onlyDigits(campo).includes(digitosBusca));
      }
      return false;
    })
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export async function createCliente(novo: NovoCliente): Promise<Cliente> {
  const { data, error } = await supabase.from("clientes").insert(novo).select().single();
  if (error) throw error;
  return data as Cliente;
}

export async function updateCliente(id: string, dados: NovoCliente): Promise<Cliente> {
  const { data, error } = await supabase.from("clientes").update(dados).eq("id", id).select().single();
  if (error) throw error;
  return data as Cliente;
}
