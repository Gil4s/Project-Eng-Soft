import type { Equipamento, StatusOS, SupabaseClient, TipoItem } from "@costuraos/shared";
import { extrairRelacao } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type {
  ClienteOpcao,
  HistoricoOrdemMaquina,
  MaquinaComCliente,
  MaquinasGateway,
  SalvarMaquinaInput,
} from "./maquinas.gateway";

interface LinhaEquipamento extends Equipamento {
  clientes: { nome: string; whatsapp: string | null } | { nome: string; whatsapp: string | null }[] | null;
}

interface LinhaHistoricoOs {
  id: string;
  numero_os: string;
  status: StatusOS;
  defeito_relatado: string;
  laudo_tecnico: string | null;
  data_entrada: string;
  data_conclusao: string | null;
  valor_total: number;
  servicos: { nome: string } | { nome: string }[] | null;
  itens_servico_peca: { tipo: TipoItem; descricao: string; quantidade: number; subtotal: number }[] | null;
}

export interface OpcoesMaquinasGatewaySupabase {
  getClient?: () => SupabaseClient;
}

function normalizarOpcional(valor?: string | null): string | null {
  const limpo = valor?.trim();
  return limpo ? limpo : null;
}

function validarMaquina(input: SalvarMaquinaInput): void {
  if (!input.cliente_id) throw new Error("Selecione o cliente proprietário da máquina.");
  if (!input.marca.trim()) throw new Error("Informe a marca da máquina.");
  if (!input.modelo.trim()) throw new Error("Informe o modelo da máquina.");
}

export function criarMaquinasGatewaySupabase({
  getClient = getSupabaseClient,
}: OpcoesMaquinasGatewaySupabase = {}): MaquinasGateway {
  return {
    async listarMaquinas(termo = ""): Promise<MaquinaComCliente[]> {
      const client = getClient();
      const { data, error } = await client
        .from("equipamentos")
        .select("*, clientes(nome, whatsapp)")
        .order("criado_em", { ascending: false })
        .limit(150);

      if (error) {
        throw new Error(`Não foi possível carregar as máquinas: ${error.message}`);
      }

      const lista: MaquinaComCliente[] = ((data ?? []) as LinhaEquipamento[]).map((linha) => {
        const cliente = extrairRelacao(linha.clientes);
        return {
          id: linha.id,
          cliente_id: linha.cliente_id,
          tipo_maquina: linha.tipo_maquina,
          marca: linha.marca,
          modelo: linha.modelo,
          numero_serie: linha.numero_serie,
          estado_conservacao: linha.estado_conservacao,
          criado_em: linha.criado_em,
          cliente_nome: cliente?.nome ?? "Cliente não identificado",
          cliente_whatsapp: cliente?.whatsapp ?? null,
        };
      });

      const busca = termo.trim().toLowerCase();
      if (!busca) return lista;

      return lista.filter((m) =>
        [m.marca, m.modelo, m.numero_serie ?? "", m.estado_conservacao ?? "", m.cliente_nome].some((campo) =>
          campo.toLowerCase().includes(busca),
        ),
      );
    },

    async listarClientesOpcoes(): Promise<ClienteOpcao[]> {
      const client = getClient();
      const { data, error } = await client
        .from("clientes")
        .select("id, nome, whatsapp")
        .order("nome", { ascending: true })
        .limit(200);

      if (error) {
        throw new Error(`Não foi possível carregar a lista de clientes: ${error.message}`);
      }

      return (data ?? []) as ClienteOpcao[];
    },

    async criarMaquina(input: SalvarMaquinaInput): Promise<Equipamento> {
      validarMaquina(input);
      const client = getClient();
      const { data, error } = await client
        .from("equipamentos")
        .insert({
          cliente_id: input.cliente_id,
          tipo_maquina: input.tipo_maquina,
          marca: input.marca.trim(),
          modelo: input.modelo.trim(),
          numero_serie: normalizarOpcional(input.numero_serie),
          estado_conservacao: normalizarOpcional(input.estado_conservacao),
        })
        .select("*")
        .single();

      if (error || !data) {
        throw new Error(`Não foi possível cadastrar a máquina: ${error?.message ?? "erro desconhecido"}`);
      }

      return data as Equipamento;
    },

    async atualizarMaquina(id: string, input: SalvarMaquinaInput): Promise<Equipamento> {
      validarMaquina(input);
      const client = getClient();
      const { data, error } = await client
        .from("equipamentos")
        .update({
          cliente_id: input.cliente_id,
          tipo_maquina: input.tipo_maquina,
          marca: input.marca.trim(),
          modelo: input.modelo.trim(),
          numero_serie: normalizarOpcional(input.numero_serie),
          estado_conservacao: normalizarOpcional(input.estado_conservacao),
        })
        .eq("id", id)
        .select("*")
        .single();

      if (error || !data) {
        throw new Error(`Não foi possível atualizar a máquina: ${error?.message ?? "erro desconhecido"}`);
      }

      return data as Equipamento;
    },

    async obterHistoricoMaquina(equipamentoId: string): Promise<HistoricoOrdemMaquina[]> {
      const client = getClient();
      const { data, error } = await client
        .from("ordens_servico")
        .select(
          "id, numero_os, status, defeito_relatado, laudo_tecnico, data_entrada, data_conclusao, valor_total, servicos(nome), itens_servico_peca(tipo, descricao, quantidade, subtotal)",
        )
        .eq("equipamento_id", equipamentoId)
        .order("data_entrada", { ascending: false });

      if (error) {
        throw new Error(`Não foi possível carregar o histórico da máquina: ${error.message}`);
      }

      return ((data ?? []) as LinhaHistoricoOs[]).map((os) => {
        const servico = extrairRelacao(os.servicos);
        return {
          id: os.id,
          numero_os: os.numero_os,
          status: os.status,
          defeito_relatado: os.defeito_relatado,
          laudo_tecnico: os.laudo_tecnico,
          servico_nome: servico?.nome ?? "Serviço não informado",
          data_entrada: os.data_entrada,
          data_conclusao: os.data_conclusao,
          valor_total: Number(os.valor_total ?? 0),
          itens: (os.itens_servico_peca ?? []).map((item) => ({
            tipo: item.tipo,
            descricao: item.descricao,
            quantidade: Number(item.quantidade),
            subtotal: Number(item.subtotal),
          })),
        };
      });
    },
  };
}
