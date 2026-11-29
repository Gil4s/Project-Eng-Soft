import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createClient,
  createEquipment,
  createServiceOrder,
  findClientsByName,
  findClientsByPhone,
  findClientsByTaxId,
  findEquipmentBySerialNumber,
  findServiceOrderById,
  findServiceOrderByNumber,
  listEquipmentByClient,
} from "./service-data";
import { supabase } from "./supabase";

vi.mock("./supabase", () => ({ supabase: { from: vi.fn(() => query) } }));

const response = vi.fn<() => Promise<unknown>>();
const query = {
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  insert: vi.fn().mockReturnThis(),
  single: vi.fn().mockReturnThis(),
  maybeSingle: vi.fn().mockReturnThis(),
  then: (...callbacks: Parameters<Promise<unknown>["then"]>) => response().then(...callbacks),
};

const client = { nome: "Cliente de teste", telefone: "00000000000", whatsapp: "00000000000" };
const equipment = {
  cliente_id: "client-id",
  tipo_maquina: "domestica_mecanica",
  marca: "Marca",
  modelo: "Modelo",
} as const;
const order = {
  numero_os: "OS-2026-0042",
  cliente_id: "client-id",
  equipamento_id: "equipment-id",
  servico_id: "service-id",
  defeito_relatado: "Ponto irregular",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("consultas que retornam listas", () => {
  it.each([
    ["clientes", "telefone", client.telefone, findClientsByPhone],
    ["clientes", "nome", client.nome, findClientsByName],
    ["clientes", "cpf_cnpj", "00000000000", findClientsByTaxId],
    ["equipamentos", "cliente_id", "client-id", listEquipmentByClient],
    ["equipamentos", "numero_serie", "serial", findEquipmentBySerialNumber],
  ])("filtra %s por %s", async (table, column, value, search) => {
    const rows = [{ id: "first" }, { id: "second" }];
    response.mockResolvedValueOnce({ data: rows, error: null });

    await expect(search(value)).resolves.toEqual(rows);
    expect(supabase.from).toHaveBeenCalledWith(table);
    expect(query.select).toHaveBeenCalledOnce();
    expect(query.eq).toHaveBeenCalledWith(column, value);
    expect(query.maybeSingle).not.toHaveBeenCalled();

    response.mockResolvedValueOnce({ data: [], error: null });
    await expect(search(value)).resolves.toEqual([]);
  });
});

describe("inserções", () => {
  async function expectInsert<T, U>(create: (input: T) => Promise<U>, table: string, input: T, row: U) {
    response.mockResolvedValueOnce({ data: row, error: null });

    await expect(create(input)).resolves.toEqual(row);
    expect(supabase.from).toHaveBeenCalledWith(table);
    expect(query.insert).toHaveBeenCalledWith(input);
    expect(query.select).toHaveBeenCalledOnce();
    expect(query.single).toHaveBeenCalledOnce();
  }

  it("retorna o cliente cadastrado", async () => {
    await expectInsert(createClient, "clientes", client, {
      ...client,
      id: "client-id",
      cpf_cnpj: null,
      endereco: null,
      criado_em: "2026-11-22T12:00:00Z",
      atualizado_em: "2026-11-22T12:00:00Z",
    });
  });

  it("retorna o equipamento cadastrado", async () => {
    await expectInsert(createEquipment, "equipamentos", equipment, {
      ...equipment,
      id: "equipment-id",
      numero_serie: null,
      estado_conservacao: null,
      criado_em: "2026-11-22T12:00:00Z",
    });
  });

  it("retorna a OS com os campos preenchidos pelo banco", async () => {
    await expectInsert(createServiceOrder, "ordens_servico", order, {
      ...order,
      id: "order-id",
      status: "recebida",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 40,
      laudo_tecnico: null,
      previsao_entrega: null,
      data_conclusao: null,
      data_entrada: "2026-11-22T12:00:00Z",
      atualizado_em: "2026-11-22T12:00:00Z",
      valor_servicos: 0,
      valor_pecas: 0,
      valor_desconto: 0,
      valor_total: 0,
    });
  });
});

it.each([
  ["id", "order-id", findServiceOrderById],
  ["numero_os", order.numero_os, findServiceOrderByNumber],
])("busca uma OS por %s", async (column, value, search) => {
  const row = { ...order, id: "order-id" };
  response.mockResolvedValueOnce({ data: row, error: null });

  await expect(search(value)).resolves.toEqual(row);
  expect(supabase.from).toHaveBeenCalledWith("ordens_servico");
  expect(query.eq).toHaveBeenCalledWith(column, value);
  expect(query.maybeSingle).toHaveBeenCalledOnce();

  response.mockResolvedValueOnce({ data: null, error: null });
  await expect(search(value)).resolves.toBeNull();
});

it.each([
  ["buscar clientes", () => findClientsByTaxId("00000000000")],
  ["cadastrar o cliente", () => createClient(client)],
  ["listar os equipamentos do cliente", () => listEquipmentByClient("client-id")],
  ["buscar equipamentos pelo número de série", () => findEquipmentBySerialNumber("serial")],
  ["cadastrar o equipamento", () => createEquipment(equipment)],
  ["cadastrar a ordem de serviço", () => createServiceOrder(order)],
  ["buscar a ordem de serviço", () => findServiceOrderByNumber(order.numero_os)],
])("repassa uma mensagem segura ao falhar ao %s", async (operation, run) => {
  response.mockResolvedValueOnce({
    data: null,
    error: { message: "Falha no Supabase", details: "Dados informados na operação" },
  });

  await expect(run()).rejects.toThrow(new Error(`Não foi possível ${operation}.`));
});
