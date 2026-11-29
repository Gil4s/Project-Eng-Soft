import {
  STATUS_OCUPA_BANCADA,
  type LotacaoOficina,
  type OcupacaoBancadaDia,
  type StatusOS,
  type SupabaseClient,
  type TipoTempo,
} from "@costuraos/shared";
import { extrairRelacao, formatarNomeMaquina } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type { AgendaGateway, DadosAgendaTecnico, OrdemNaAgenda, PeriodoAgenda } from "./agenda.gateway";

interface LinhaOrdemAgenda {
  id: string;
  numero_os: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  duracao_prevista_min: number;
  previsao_entrega: string | null;
  clientes: { nome: string } | { nome: string }[] | null;
  equipamentos: { marca: string; modelo: string } | { marca: string; modelo: string }[] | null;
  servicos: { nome: string } | { nome: string }[] | null;
}

export interface OpcoesAgendaGatewaySupabase {
  getClient?: () => SupabaseClient;
}

// Inclui "pronta" para que o modal do dia e a fila das 3 próximas entregas mostrem também máquinas
// prontas aguardando retirada; o cálculo de minutos ocupados da bancada segue exclusivo de ocupacao_bancada.
const STATUS_ATIVOS_AGENDA: readonly StatusOS[] = [...STATUS_OCUPA_BANCADA, "pronta"];

function normalizarPeriodo(periodo?: number | PeriodoAgenda): { inicio?: string; dias: number } {
  const brutoDias = typeof periodo === "number" ? periodo : (periodo?.dias ?? 14);
  const dias = Math.min(Math.max(Math.trunc(brutoDias) || 14, 1), 90);
  const inicio = typeof periodo === "object" && periodo?.inicio ? periodo.inicio.trim() : undefined;
  return { inicio: inicio || undefined, dias };
}

export function criarAgendaGatewaySupabase({
  getClient = getSupabaseClient,
}: OpcoesAgendaGatewaySupabase = {}): AgendaGateway {
  return {
    async carregarAgenda(periodo?: number | PeriodoAgenda): Promise<DadosAgendaTecnico> {
      const client = getClient();
      const { inicio, dias } = normalizarPeriodo(periodo);
      const paramsOcupacao = inicio ? { p_inicio: inicio, p_dias: dias } : { p_dias: dias };

      const [lotacaoRes, ocupacaoRes, ordensRes] = await Promise.all([
        client.rpc("lotacao_oficina"),
        client.rpc("ocupacao_bancada", paramsOcupacao),
        client
          .from("ordens_servico")
          .select(
            "id, numero_os, status, classificacao_tempo, duracao_prevista_min, previsao_entrega, clientes(nome), equipamentos(marca, modelo), servicos(nome)",
          )
          .in("status", [...STATUS_ATIVOS_AGENDA])
          .order("previsao_entrega", { ascending: true, nullsFirst: false }),
      ]);

      if (lotacaoRes.error) {
        throw new Error(`Não foi possível consultar a lotação da oficina: ${lotacaoRes.error.message}`);
      }
      if (ocupacaoRes.error) {
        throw new Error(`Não foi possível carregar a agenda diária: ${ocupacaoRes.error.message}`);
      }
      if (ordensRes.error) {
        throw new Error(`Não foi possível listar as OS agendadas: ${ordensRes.error.message}`);
      }

      const lotacaoBruta = extrairRelacao(lotacaoRes.data as LotacaoOficina | LotacaoOficina[] | null);
      const lotacao: LotacaoOficina = lotacaoBruta
        ? {
            maquinas_na_oficina: Number(lotacaoBruta.maquinas_na_oficina),
            limite_maquinas: Number(lotacaoBruta.limite_maquinas),
            acima_do_limite: Boolean(lotacaoBruta.acima_do_limite),
          }
        : { maquinas_na_oficina: 0, limite_maquinas: 8, acima_do_limite: false };

      const diasMapeados: OcupacaoBancadaDia[] = ((ocupacaoRes.data ?? []) as OcupacaoBancadaDia[]).map(
        (d) => ({
          dia: String(d.dia),
          funciona: Boolean(d.funciona),
          os_agendadas: Number(d.os_agendadas),
          minutos_ocupados: Number(d.minutos_ocupados),
          capacidade_min: Number(d.capacidade_min),
          minutos_livres: Number(d.minutos_livres),
          lotado: Boolean(d.lotado),
        }),
      );

      const ordens: OrdemNaAgenda[] = ((ordensRes.data ?? []) as LinhaOrdemAgenda[]).map((linha) => {
        const cliente = extrairRelacao(linha.clientes);
        const equipamento = extrairRelacao(linha.equipamentos);
        const servico = extrairRelacao(linha.servicos);
        return {
          id: linha.id,
          numero_os: linha.numero_os,
          status: linha.status,
          classificacao_tempo: linha.classificacao_tempo,
          duracao_prevista_min: Number(linha.duracao_prevista_min),
          previsao_entrega: linha.previsao_entrega,
          cliente_nome: cliente?.nome ?? "Cliente não identificado",
          maquina: formatarNomeMaquina(equipamento),
          servico_nome: servico?.nome ?? "Serviço não especificado",
        };
      });

      return { lotacao, dias: diasMapeados, ordens };
    },
  };
}
