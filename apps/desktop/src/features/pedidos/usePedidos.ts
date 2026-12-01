import { useQuery } from "@tanstack/react-query";
import type { ItemServicoPeca, Pagamento, StatusOS, TipoTempo } from "@costuraos/shared";
import { extrairRelacao, formatarNomeMaquina } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";

const TAMANHO_PAGINA = 20;
const CAMPOS =
  "id, numero_os, status, classificacao_tempo, data_entrada, previsao_entrega, valor_total, defeito_relatado, clientes(nome), servicos(nome), equipamentos(marca, modelo), pagamentos(id, metodo, status, valor, data_pagamento)";
const CAMPOS_DETALHE =
  CAMPOS +
  ", valor_servicos, valor_pecas, valor_desconto, itens_servico_peca(id, tipo, descricao, quantidade, subtotal)";

type PagamentoPedido = Pick<Pagamento, "id" | "metodo" | "status" | "valor" | "data_pagamento">;
type ItemPedido = Pick<ItemServicoPeca, "id" | "tipo" | "descricao" | "quantidade" | "subtotal">;

interface LinhaPedido {
  id: string;
  numero_os: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  data_entrada: string;
  previsao_entrega: string | null;
  valor_total: number;
  pagamentos: PagamentoPedido[] | null;
  defeito_relatado: string;
  clientes: { nome: string } | null;
  servicos: { nome: string } | null;
  equipamentos: { marca: string; modelo: string } | null;
}

interface LinhaDetalhePedido extends LinhaPedido {
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  itens_servico_peca: ItemPedido[] | null;
}

function lerPedido(linha: LinhaPedido) {
  const pagamentos = (linha.pagamentos ?? []).map((p) => ({ ...p, valor: Number(p.valor) }));
  const aprovados = pagamentos.filter((p) => p.status === "aprovado");
  return {
    id: linha.id,
    numero_os: linha.numero_os,
    status: linha.status,
    classificacao_tempo: linha.classificacao_tempo,
    data_entrada: linha.data_entrada,
    previsao_entrega: linha.previsao_entrega,
    defeito_relatado: linha.defeito_relatado,
    valor_total: Number(linha.valor_total),
    recebido: aprovados.length
      ? aprovados.reduce((centavos, p) => centavos + Math.round(p.valor * 100), 0) / 100
      : null,
    pagamentos,
    cliente_nome: extrairRelacao(linha.clientes)?.nome ?? "Cliente",
    maquina: formatarNomeMaquina(extrairRelacao(linha.equipamentos)),
    servico: extrairRelacao(linha.servicos)?.nome ?? "Serviço",
  };
}

function lerDetalhePedido(linha: LinhaDetalhePedido) {
  return {
    ...lerPedido(linha),
    servicos: Number(linha.valor_servicos),
    pecas: Number(linha.valor_pecas),
    desconto: Number(linha.valor_desconto),
    itens: (linha.itens_servico_peca ?? []).map((item) => ({ ...item, subtotal: Number(item.subtotal) })),
  };
}

export type Pedido = ReturnType<typeof lerDetalhePedido>;
export type ResumoPedido = ReturnType<typeof lerPedido>;

export function usePedidos(pagina: number, apenasFinalizados: boolean) {
  return useQuery({
    queryKey: ["pedidos", "lista", apenasFinalizados, pagina],
    queryFn: async () => {
      const inicio = pagina * TAMANHO_PAGINA;
      const consulta = getSupabaseClient().from("ordens_servico").select(CAMPOS);
      if (apenasFinalizados) consulta.in("status", ["entregue", "recusada"]);
      const { data, error } = await consulta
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
        .select(CAMPOS_DETALHE)
        .eq("id", id!)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data ? lerDetalhePedido(data as unknown as LinhaDetalhePedido) : null;
    },
  });
}

interface Movimento {
  id: string;
  status_novo: StatusOS;
  data_mudanca: string;
  observacao: string | null;
}

export function useMovimentos(pagina: number, ordemId: string) {
  return useQuery({
    queryKey: ["pedidos", "historico", ordemId, pagina],
    queryFn: async () => {
      const inicio = pagina * TAMANHO_PAGINA;
      const { data, error } = await getSupabaseClient()
        .from("historico_status")
        .select("id, status_novo, data_mudanca, observacao")
        .eq("ordem_servico_id", ordemId)
        .order("data_mudanca", { ascending: false })
        .order("id")
        .range(inicio, inicio + TAMANHO_PAGINA);
      if (error) throw new Error(error.message);
      const linhas = (data ?? []) as unknown as Movimento[];
      return { movimentos: linhas.slice(0, TAMANHO_PAGINA), temMais: linhas.length > TAMANHO_PAGINA };
    },
  });
}
