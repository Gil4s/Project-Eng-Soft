import type {
  HistoricoStatus,
  LotacaoOficina,
  OcupacaoBancadaDia,
  StatusOS,
  SupabaseClient,
  TipoTempo,
} from "@costuraos/shared";
import {
  mensagemTransicaoInvalida,
  podeTransicionar,
  transicoesPermitidas,
} from "@/application/statusTransitions";
import { extrairRelacao, formatarNomeMaquina, obterResponsavelAtual } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import { TransicaoNaoPermitidaError, type BancadaGateway, type MoverOrdemInput } from "./bancada.gateway";
import type { CapacidadeBancada, OrdemNaBancada } from "./bancada.model";

const JANELA_ENTREGUES_DIAS = 7;

interface LinhaOrdemBancada {
  id: string;
  numero_os: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  duracao_prevista_min: number;
  previsao_entrega: string | null;
  valor_total: number | null;
  servicos?: { nome: string } | { nome: string }[] | null;
  clientes: { nome: string } | { nome: string }[] | null;
  equipamentos: { marca: string; modelo: string } | { marca: string; modelo: string }[] | null;
}

export interface OpcoesBancadaGatewaySupabase {
  getClient?: () => SupabaseClient;
  agora?: () => Date;
}

function hojeIso(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function criarBancadaGatewaySupabase({
  getClient = getSupabaseClient,
  agora = () => new Date(),
}: OpcoesBancadaGatewaySupabase = {}): BancadaGateway {
  return {
    async listarOrdens(): Promise<OrdemNaBancada[]> {
      const client = getClient();
      const limiteEntregues = new Date(
        agora().getTime() - JANELA_ENTREGUES_DIAS * 24 * 60 * 60 * 1000,
      ).toISOString();

      const { data, error } = await client
        .from("ordens_servico")
        .select(
          "id, numero_os, status, classificacao_tempo, duracao_prevista_min, previsao_entrega, valor_total, clientes(nome), equipamentos(marca, modelo), servicos(nome)",
        )
        .or(`status.neq.entregue,atualizado_em.gte.${limiteEntregues}`)
        .order("previsao_entrega", { ascending: true, nullsFirst: false });

      if (error) {
        throw new Error(`Não foi possível carregar as ordens da bancada: ${error.message}`);
      }

      return ((data ?? []) as LinhaOrdemBancada[]).map((linha) => {
        const cliente = extrairRelacao(linha.clientes);
        const equipamento = extrairRelacao(linha.equipamentos);
        return {
          id: linha.id,
          numero_os: linha.numero_os,
          status: linha.status,
          classificacao_tempo: linha.classificacao_tempo,
          duracao_prevista_min: Number(linha.duracao_prevista_min),
          previsao_entrega: linha.previsao_entrega,
          valor_total: linha.valor_total == null ? undefined : Number(linha.valor_total),
          servico_nome: extrairRelacao(linha.servicos)?.nome,
          cliente_nome: cliente?.nome ?? "Cliente não identificado",
          maquina: formatarNomeMaquina(equipamento),
        };
      });
    },

    async obterCapacidade(): Promise<CapacidadeBancada> {
      const client = getClient();
      const [lotacaoRes, ocupacaoRes] = await Promise.all([
        client.rpc("lotacao_oficina"),
        client.rpc("ocupacao_bancada", { p_dias: 1 }),
      ]);

      if (lotacaoRes.error) {
        throw new Error(`Não foi possível consultar a lotação da oficina: ${lotacaoRes.error.message}`);
      }
      if (ocupacaoRes.error) {
        throw new Error(`Não foi possível consultar a ocupação da bancada: ${ocupacaoRes.error.message}`);
      }

      const lotacaoBruta = extrairRelacao(lotacaoRes.data as LotacaoOficina | LotacaoOficina[] | null);
      const hojeBruto = extrairRelacao(ocupacaoRes.data as OcupacaoBancadaDia | OcupacaoBancadaDia[] | null);

      const lotacao: LotacaoOficina = lotacaoBruta
        ? {
            maquinas_na_oficina: Number(lotacaoBruta.maquinas_na_oficina),
            limite_maquinas: Number(lotacaoBruta.limite_maquinas),
            acima_do_limite: Boolean(lotacaoBruta.acima_do_limite),
          }
        : { maquinas_na_oficina: 0, limite_maquinas: 8, acima_do_limite: false };

      const hoje: OcupacaoBancadaDia = hojeBruto
        ? {
            dia: String(hojeBruto.dia),
            funciona: Boolean(hojeBruto.funciona),
            os_agendadas: Number(hojeBruto.os_agendadas),
            minutos_ocupados: Number(hojeBruto.minutos_ocupados),
            capacidade_min: Number(hojeBruto.capacidade_min),
            minutos_livres: Number(hojeBruto.minutos_livres),
            lotado: Boolean(hojeBruto.lotado),
          }
        : {
            dia: hojeIso(agora()),
            funciona: false,
            os_agendadas: 0,
            minutos_ocupados: 0,
            capacidade_min: 480,
            minutos_livres: 480,
            lotado: false,
          };

      return { lotacao, hoje };
    },

    transicoesPermitidas,

    async moverOrdem({ ordemId, novoStatus, observacao }: MoverOrdemInput): Promise<HistoricoStatus> {
      const client = getClient();
      const { data: atual, error: erroBusca } = await client
        .from("ordens_servico")
        .select("id, numero_os, status, data_conclusao")
        .eq("id", ordemId)
        .maybeSingle();

      if (erroBusca) {
        throw new Error(`Não foi possível localizar a OS: ${erroBusca.message}`);
      }
      if (!atual) {
        throw new Error("OS não encontrada. Atualize o painel e tente de novo.");
      }

      const statusAtual = atual.status as StatusOS;
      if (!podeTransicionar(statusAtual, novoStatus)) {
        throw new TransicaoNaoPermitidaError(
          statusAtual,
          novoStatus,
          mensagemTransicaoInvalida(atual.numero_os as string, statusAtual, novoStatus),
        );
      }

      // RN01: nenhuma OS avança de Recebida para Em Diagnóstico sem checklist de entrada conferido.
      if (statusAtual === "recebida" && novoStatus === "diagnostico") {
        const { data: checklist, error: erroChecklist } = await client
          .from("checklists_acessorios")
          .select("id, conferido_entrada_em")
          .eq("ordem_servico_id", ordemId)
          .maybeSingle();

        if (erroChecklist) {
          throw new Error(`Não foi possível validar o checklist de entrada: ${erroChecklist.message}`);
        }
        if (!checklist || !checklist.conferido_entrada_em) {
          throw new Error(
            "A OS não pode ir para Em Diagnóstico sem o checklist de acessórios preenchido na entrada (RN01).",
          );
        }
      }

      const agoraIso = agora().toISOString();
      const patch: Record<string, unknown> = { status: novoStatus };
      if ((novoStatus === "pronta" || novoStatus === "entregue") && !atual.data_conclusao) {
        patch.data_conclusao = agoraIso;
      }

      const { error: erroAtualizacao } = await client.from("ordens_servico").update(patch).eq("id", ordemId);

      if (erroAtualizacao) {
        throw new Error(`Não foi possível atualizar o status da OS: ${erroAtualizacao.message}`);
      }

      const responsavel = await obterResponsavelAtual(client);
      const { data: historico, error: erroHistorico } = await client
        .from("historico_status")
        .insert({
          ordem_servico_id: ordemId,
          status_anterior: statusAtual,
          status_novo: novoStatus,
          observacao: observacao?.trim() || null,
          responsavel,
          data_mudanca: agoraIso,
        })
        .select("*")
        .single();

      if (erroHistorico || !historico) {
        throw new Error(
          `O status foi atualizado, mas não foi possível registrar o histórico: ${erroHistorico?.message ?? "erro desconhecido"}`,
        );
      }

      return historico as HistoricoStatus;
    },
  };
}
