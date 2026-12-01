import type { Equipamento, LotacaoOficina, Servico, SupabaseClient } from "@costuraos/shared";
import { extrairRelacao } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type { AbrirOrdemInput, ClienteResumoOs, OrdemAbertaResumo, OrdensGateway } from "./ordens.gateway";

export interface OpcoesOrdensGatewaySupabase {
  getClient?: () => SupabaseClient;
}

export function criarOrdensGatewaySupabase({
  getClient = getSupabaseClient,
}: OpcoesOrdensGatewaySupabase = {}): OrdensGateway {
  return {
    async listarClientes(): Promise<ClienteResumoOs[]> {
      const client = getClient();
      const { data, error } = await client
        .from("clientes")
        .select("id, nome, telefone, whatsapp")
        .order("nome", { ascending: true })
        .limit(200);

      if (error) {
        throw new Error(`Não foi possível carregar os clientes: ${error.message}`);
      }

      return (data ?? []) as ClienteResumoOs[];
    },

    async listarEquipamentosPorCliente(clienteId: string): Promise<Equipamento[]> {
      if (!clienteId) return [];
      const client = getClient();
      const { data, error } = await client
        .from("equipamentos")
        .select("*")
        .eq("cliente_id", clienteId)
        .order("criado_em", { ascending: false });

      if (error) {
        throw new Error(`Não foi possível listar as máquinas do cliente: ${error.message}`);
      }

      return (data ?? []) as Equipamento[];
    },

    async listarServicosAtivos(): Promise<Servico[]> {
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .select("*")
        .eq("ativo", true)
        .order("nome", { ascending: true });

      if (error) {
        throw new Error(`Não foi possível carregar o catálogo de serviços: ${error.message}`);
      }

      return ((data ?? []) as Servico[]).map((s) => ({
        ...s,
        duracao_minutos: Number(s.duracao_minutos),
        preco_base: Number(s.preco_base),
      }));
    },

    async obterLotacao(): Promise<LotacaoOficina> {
      const client = getClient();
      const { data, error } = await client.rpc("lotacao_oficina");
      if (error) {
        throw new Error(`Não foi possível consultar a lotação da oficina: ${error.message}`);
      }
      const bruto = extrairRelacao(data as LotacaoOficina | LotacaoOficina[] | null);
      return bruto
        ? {
            maquinas_na_oficina: Number(bruto.maquinas_na_oficina),
            limite_maquinas: Number(bruto.limite_maquinas),
            acima_do_limite: Boolean(bruto.acima_do_limite),
          }
        : { maquinas_na_oficina: 0, limite_maquinas: 8, acima_do_limite: false };
    },

    async sugerirDiaBancada(duracaoMin: number): Promise<string | null> {
      if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) return null;
      const client = getClient();
      const { data, error } = await client.rpc("sugerir_dia_bancada", {
        p_duracao_min: duracaoMin,
      });
      if (error) {
        throw new Error(`Não foi possível calcular o dia sugerido na bancada: ${error.message}`);
      }
      return typeof data === "string" && data.trim() ? data.trim() : null;
    },

    async abrirOrdem(input: AbrirOrdemInput): Promise<OrdemAbertaResumo> {
      const { data, error } = await getClient().rpc("abrir_pedido_aprovado", {
        p_id: input.requestId,
        p_cliente_id: input.cliente_id,
        p_equipamento_id: input.equipamento_id,
        p_servico_id: input.servico_id,
        p_dia: input.previsao_dia,
        p_defeito: input.defeito_relatado.trim(),
        p_acessorios: input.acessorios?.trim() || null,
        p_laudo: input.laudo.trim() || null,
        p_servico_centavos: Math.round(input.precoServico * 100),
        p_extras: input.itensExtras.map((item) => ({
          tipo: item.tipo,
          descricao: item.descricao.trim(),
          quantidade: item.quantidade,
          centavos: Math.round(item.valor_unitario * 100),
        })),
        p_desconto_centavos: Math.round(input.desconto * 100),
        p_aprovado: input.aprovado,
      });
      if (error || !data) throw new Error(error?.message ?? "Não foi possível registrar o pedido.");
      return data as OrdemAbertaResumo;
    },
  };
}
