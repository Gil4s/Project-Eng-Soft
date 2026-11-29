import type { Cliente, Equipamento, OrdemServico } from "@costuraos/shared";
import { supabase } from "./supabase";

type NewClient = Pick<Cliente, "nome" | "telefone" | "whatsapp"> &
  Partial<Pick<Cliente, "cpf_cnpj" | "endereco">>;

type NewEquipment = Pick<Equipamento, "cliente_id" | "tipo_maquina" | "marca" | "modelo"> &
  Partial<Pick<Equipamento, "numero_serie" | "estado_conservacao">>;

type NewServiceOrder = Pick<
  OrdemServico,
  "numero_os" | "cliente_id" | "equipamento_id" | "servico_id" | "defeito_relatado"
> &
  Partial<Pick<OrdemServico, "previsao_entrega" | "duracao_prevista_min">>;

type QueryResult<T> = { data: T; error: null } | { data: null; error: object };

function readResult<T>(result: QueryResult<T>, message: string): T {
  if (result.error !== null) throw new Error(message);
  return result.data;
}

// These fields are not unique in the database. Return all matches.
async function findClients(column: "telefone" | "nome" | "cpf_cnpj", value: string): Promise<Cliente[]> {
  const result = await supabase.from("clientes").select<"*", Cliente>().eq(column, value);
  return readResult(result, "Não foi possível buscar clientes.");
}

export function findClientsByPhone(phone: string): Promise<Cliente[]> {
  return findClients("telefone", phone);
}

export function findClientsByName(name: string): Promise<Cliente[]> {
  return findClients("nome", name);
}

export function findClientsByTaxId(taxId: string): Promise<Cliente[]> {
  return findClients("cpf_cnpj", taxId);
}

export async function createClient(client: NewClient): Promise<Cliente> {
  const result = await supabase.from("clientes").insert(client).select<"*", Cliente>().single();
  return readResult(result, "Não foi possível cadastrar o cliente.");
}

export async function listEquipmentByClient(clientId: string): Promise<Equipamento[]> {
  const result = await supabase.from("equipamentos").select<"*", Equipamento>().eq("cliente_id", clientId);
  return readResult(result, "Não foi possível listar os equipamentos do cliente.");
}

export async function findEquipmentBySerialNumber(serialNumber: string): Promise<Equipamento[]> {
  const result = await supabase
    .from("equipamentos")
    .select<"*", Equipamento>()
    .eq("numero_serie", serialNumber);
  return readResult(result, "Não foi possível buscar equipamentos pelo número de série.");
}

export async function createEquipment(equipment: NewEquipment): Promise<Equipamento> {
  const result = await supabase.from("equipamentos").insert(equipment).select<"*", Equipamento>().single();
  return readResult(result, "Não foi possível cadastrar o equipamento.");
}

export async function createServiceOrder(order: NewServiceOrder): Promise<OrdemServico> {
  const result = await supabase.from("ordens_servico").insert(order).select<"*", OrdemServico>().single();
  return readResult(result, "Não foi possível cadastrar a ordem de serviço.");
}

async function findServiceOrder(column: "id" | "numero_os", value: string): Promise<OrdemServico | null> {
  const result = await supabase
    .from("ordens_servico")
    .select<"*", OrdemServico>()
    .eq(column, value)
    .maybeSingle();
  return readResult(result, "Não foi possível buscar a ordem de serviço.");
}

export function findServiceOrderById(id: string): Promise<OrdemServico | null> {
  return findServiceOrder("id", id);
}

export function findServiceOrderByNumber(number: string): Promise<OrdemServico | null> {
  return findServiceOrder("numero_os", number);
}
