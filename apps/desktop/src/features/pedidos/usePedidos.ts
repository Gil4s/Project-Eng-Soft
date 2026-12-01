import { useQuery } from "@tanstack/react-query";
import type { StatusOS } from "@costuraos/shared";
import { extrairRelacao, formatarNomeMaquina } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";

const TAMANHO_PAGINA = 20;
const CAMPOS =
  "id, numero_os, status, data_entrada, previsao_entrega, valor_total, defeito_relatado, clientes(nome), servicos(nome), equipamentos(marca, modelo)";

interface LinhaPedido {
  id: string;
  numero_os: string;
  status: StatusOS;
  data_entrada: string;
  previsao_entrega: string | null;
  valor_total: number;
  defeito_relatado: string;
  clientes: { nome: string } | null;
  servicos: { nome: string } | null;
  equipamentos: { marca: string; modelo: string } | null;
}

function lerPedido(linha: LinhaPedido) {
  return {
    id: linha.id,
    numero_os: linha.numero_os,
    status: linha.status,
    data_entrada: linha.data_entrada,
    previsao_entrega: linha.previsao_entrega,
    defeito_relatado: linha.defeito_relatado,
    valor_total: Number(linha.valor_total),
    cliente_nome: extrairRelacao(linha.clientes)?.nome ?? "Cliente",
    maquina: formatarNomeMaquina(extrairRelacao(linha.equipamentos)),
    servico: extrairRelacao(linha.servicos)?.nome ?? "Serviço",
  };
}

export type Pedido = ReturnType<typeof lerPedido>;

export function usePedidos(pagina: number) {
  return useQuery({
    queryKey: ["pedidos", "lista", pagina],
    queryFn: async () => {
      const inicio = pagina * TAMANHO_PAGINA;
      const { data, error } = await getSupabaseClient()
        .from("ordens_servico")
        .select(CAMPOS)
        .order("data_entrada", { ascending: false })
        .order("id")
        .range(inicio, inicio + TAMANHO_PAGINA);
      if (error) throw new Error(error.message);
      const linhas = (data ?? []) as unknown as LinhaPedido[];
      return {
        pedidos: linhas.slice(0, TAMANHO_PAGINA).map(lerPedido),
        temMais: linhas.length > TAMANHO_PAGINA,
      };
    },
  });
}

export function usePedido(id: string | null) {
  return useQuery({
    queryKey: ["pedidos", "detalhe", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from("ordens_servico")
        .select(CAMPOS)
        .eq("id", id!)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? lerPedido(data as unknown as LinhaPedido) : null;
    },
  });
}

interface Movimento {
  id: string;
  ordem_servico_id: string;
  status_novo: StatusOS;
  data_mudanca: string;
  observacao: string | null;
  ordens_servico: { numero_os: string } | null;
}

export function useMovimentos(pagina: number, ordemId?: string) {
  return useQuery({
    queryKey: ["pedidos", "historico", ordemId ?? "todas", pagina],
    queryFn: async () => {
      let query = getSupabaseClient()
        .from("historico_status")
        .select("id, ordem_servico_id, status_novo, data_mudanca, observacao, ordens_servico(numero_os)");
      if (ordemId) query = query.eq("ordem_servico_id", ordemId);
      const inicio = pagina * TAMANHO_PAGINA;
      const { data, error } = await query
        .order("data_mudanca", { ascending: false })
        .order("id")
        .range(inicio, inicio + TAMANHO_PAGINA);
      if (error) throw new Error(error.message);
      const linhas = (data ?? []) as unknown as Movimento[];
      return { movimentos: linhas.slice(0, TAMANHO_PAGINA), temMais: linhas.length > TAMANHO_PAGINA };
    },
  });
}
