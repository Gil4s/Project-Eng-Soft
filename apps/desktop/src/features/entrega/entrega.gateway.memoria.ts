import type { HistoricoStatus, StatusOS } from "@costuraos/shared";
import {
  DevolucaoIncompletaError,
  OrdemEntregaNaoEncontradaError,
  type ConfirmarDevolucaoInput,
  type EntregaGateway,
} from "./entrega.gateway";
import {
  extrairItensChecklistEntrada,
  type OrdemParaEntrega,
  type ResultadoConferenciaDevolucao,
} from "./entrega.model";

export interface OpcoesEntregaGatewayMemoria {
  ordens: readonly OrdemParaEntrega[];
  responsavel?: string;
  agora?: () => Date;
  latenciaMs?: number;
}

export interface EntregaGatewayMemoria extends EntregaGateway {
  historicoRegistrado(): readonly HistoricoStatus[];
  statusAtual(ordemId: string): StatusOS | undefined;
}

function clonarOrdem(ordem: OrdemParaEntrega): OrdemParaEntrega {
  return {
    ...ordem,
    checklist: { ...ordem.checklist },
  };
}

function aguardar(ms: number): Promise<void> {
  return ms > 0 ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve();
}

export function criarEntregaGatewayMemoria({
  ordens,
  responsavel = "Balcão (demonstração)",
  agora = () => new Date(),
  latenciaMs = 0,
}: OpcoesEntregaGatewayMemoria): EntregaGatewayMemoria {
  const fila = new Map<string, OrdemParaEntrega>(ordens.map((ordem) => [ordem.id, clonarOrdem(ordem)]));
  const statusPorId = new Map<string, StatusOS>(ordens.map((ordem) => [ordem.id, ordem.status]));
  const historico: HistoricoStatus[] = [];
  let sequenciaHistorico = 0;

  return {
    async listarOrdensParaEntrega(): Promise<OrdemParaEntrega[]> {
      await aguardar(latenciaMs);
      return Array.from(fila.values()).map(clonarOrdem);
    },

    async confirmarDevolucao({
      ordemId,
      itensConferidos,
    }: ConfirmarDevolucaoInput): Promise<ResultadoConferenciaDevolucao> {
      await aguardar(latenciaMs);

      const ordem = fila.get(ordemId);
      if (!ordem) {
        throw new OrdemEntregaNaoEncontradaError(ordemId);
      }

      const itensEsperados = extrairItensChecklistEntrada(ordem.checklist);
      const marcados = new Set(itensConferidos);
      const faltantes = itensEsperados.filter((item) => !marcados.has(item.chave)).map((item) => item.rotulo);

      if (faltantes.length > 0) {
        throw new DevolucaoIncompletaError(faltantes);
      }

      const conferidoDevolucaoEm = agora().toISOString();
      ordem.checklist = {
        ...ordem.checklist,
        conferido_devolucao_em: conferidoDevolucaoEm,
      };

      if (ordem.status === "recusada") {
        sequenciaHistorico += 1;
        const registro: HistoricoStatus = {
          id: `hist-entrega-${sequenciaHistorico}`,
          ordem_servico_id: ordem.id,
          status_anterior: "recusada",
          status_novo: "entregue",
          observacao: "Devolução conferida no balcão sem cobrança e sem termo de garantia (OS recusada).",
          responsavel,
          data_mudanca: conferidoDevolucaoEm,
        };
        historico.push(registro);
        statusPorId.set(ordem.id, "entregue");
        fila.delete(ordem.id);

        return {
          proximoPasso: "entregue_sem_cobranca",
          ordemId: ordem.id,
          numeroOs: ordem.numero_os,
          conferidoDevolucaoEm,
          historico: registro,
        };
      }

      // OS reparada ("pronta"): registra conferido_devolucao_em e mantém status "pronta" até quitar no CSU09/CSU10.
      return {
        proximoPasso: "pagamento_e_garantia",
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        conferidoDevolucaoEm,
      };
    },

    historicoRegistrado(): readonly HistoricoStatus[] {
      return historico.slice();
    },

    statusAtual(ordemId: string): StatusOS | undefined {
      return statusPorId.get(ordemId);
    },
  };
}
