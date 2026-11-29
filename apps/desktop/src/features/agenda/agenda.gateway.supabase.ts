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
import type { AgendaGateway, DadosAgendaTecnico, OrdemNaAgenda } from "./agenda.gateway";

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

export function criarAgendaGatewaySupabase({
  getClient = getSupabaseClient,
}: OpcoesAgendaGatewaySupabase = {}): AgendaGateway {
  return {
    async carregarAgenda(dias = 14): Promise<DadosAgendaTecnico> {
      const client = getClient();
      const [lotacaoRes, ocupacaoRes, ordensRes] = await Promise.all([
        client.rpc("lotacao_oficina"),
        client.rpc("ocupacao_bancada", { p_dias: dias }),
        client
          .from("ordens_servico")
          .select(
            "id, numero_os, status, classificacao_tempo, duracao_prevista_min, previsao_entrega, clientes(nome), equipamentos(marca, modelo), servicos(nome)",
          )
          .in("status", [...STATUS_OCUPA_BANCADA])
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
