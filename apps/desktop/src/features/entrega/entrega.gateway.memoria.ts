import type { HistoricoStatus, Pagamento, StatusOS } from "@costuraos/shared";
import {
  DevolucaoIncompletaError,
  DevolucaoNaoConferidaError,
  OrdemEntregaNaoEncontradaError,
  PagamentoNaoPermitidoError,
  PagamentoRecusadoError,
  type ConfirmarDevolucaoInput,
  type ConfirmarPagamentoInput,
  type EntregaGateway,
  type IniciarPagamentoSandboxInput,
} from "./entrega.gateway";
import {
  BASE_LEGAL_GARANTIA,
  DIAS_GARANTIA_LEGAL,
  METODO_PAGAMENTO_LABEL,
  calcularDataValidadeGarantia,
  extrairItensChecklistEntrada,
  gerarPayloadPixSandbox,
  type CobrancaSandboxPendente,
  type OrdemParaEntrega,
  type ResultadoConferenciaDevolucao,
  type ResultadoQuitacaoEntrega,
  type TermoGarantia,
} from "./entrega.model";

export interface OpcoesEntregaGatewayMemoria {
  ordens: readonly OrdemParaEntrega[];
  responsavel?: string;
  agora?: () => Date;
  latenciaMs?: number;
}

export interface EntregaGatewayMemoria extends EntregaGateway {
  historicoRegistrado(): readonly HistoricoStatus[];
  pagamentosRegistrados(): readonly Pagamento[];
  statusAtual(ordemId: string): StatusOS | undefined;
}

function clonarOrdem(ordem: OrdemParaEntrega): OrdemParaEntrega {
  return {
    ...ordem,
    itens_orcamento: ordem.itens_orcamento.map((item) => ({ ...item })),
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
  const pagamentos: Pagamento[] = [];
  let sequenciaHistorico = 0;
  let sequenciaPagamento = 0;
  let sequenciaTermo = 0;

  function exigirOrdemProntaConferida(ordemId: string): OrdemParaEntrega {
    const ordem = fila.get(ordemId);
    if (!ordem) {
      throw new OrdemEntregaNaoEncontradaError(ordemId);
    }
    if (ordem.status !== "pronta") {
      throw new PagamentoNaoPermitidoError(
        "OS recusada não gera cobrança de reparo nem emissão de termo de garantia (RN06).",
      );
    }
    if (!ordem.checklist.conferido_devolucao_em) {
      throw new DevolucaoNaoConferidaError();
    }
    return ordem;
  }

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

      return {
        proximoPasso: "pagamento_e_garantia",
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        conferidoDevolucaoEm,
      };
    },

    async iniciarPagamentoSandbox({
      ordemId,
      metodo,
    }: IniciarPagamentoSandboxInput): Promise<CobrancaSandboxPendente> {
      await aguardar(latenciaMs);

      const ordem = exigirOrdemProntaConferida(ordemId);
      sequenciaPagamento += 1;
      const criadoEm = agora().toISOString();
      const idGatewaySandbox = `mp-sbx-${metodo.replace("_", "-")}-${String(sequenciaPagamento).padStart(4, "0")}`;

      const registroPendente: Pagamento = {
        id: `pag-${sequenciaPagamento}`,
        ordem_servico_id: ordem.id,
        metodo,
        status: "pendente",
        id_gateway_sandbox: idGatewaySandbox,
        valor: ordem.valor_total,
        data_pagamento: criadoEm,
      };
      pagamentos.push(registroPendente);

      return {
        pagamentoId: registroPendente.id,
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        metodo,
        valor: ordem.valor_total,
        idGatewaySandbox,
        codigoPixCopiaCola:
          metodo === "pix"
            ? gerarPayloadPixSandbox(ordem.numero_os, ordem.valor_total, idGatewaySandbox)
            : null,
        criadoEm,
      };
    },

    async confirmarPagamento({
      ordemId,
      metodo,
      idGatewaySandbox = null,
      simularRecusa = false,
    }: ConfirmarPagamentoInput): Promise<ResultadoQuitacaoEntrega> {
      await aguardar(latenciaMs);

      const ordem = exigirOrdemProntaConferida(ordemId);
      const dataPagamento = agora().toISOString();
      const gatewayId =
        metodo === "dinheiro"
          ? null
          : (idGatewaySandbox ??
            `mp-sbx-${metodo.replace("_", "-")}-${String(sequenciaPagamento + 1).padStart(4, "0")}`);

      sequenciaPagamento += 1;
      if (simularRecusa) {
        pagamentos.push({
          id: `pag-${sequenciaPagamento}`,
          ordem_servico_id: ordem.id,
          metodo,
          status: "recusado",
          id_gateway_sandbox: gatewayId,
          valor: ordem.valor_total,
          data_pagamento: dataPagamento,
        });
        throw new PagamentoRecusadoError(gatewayId);
      }

      const pagamentoAprovado: Pagamento = {
        id: `pag-${sequenciaPagamento}`,
        ordem_servico_id: ordem.id,
        metodo,
        status: "aprovado",
        id_gateway_sandbox: gatewayId,
        valor: ordem.valor_total,
        data_pagamento: dataPagamento,
      };
      pagamentos.push(pagamentoAprovado);

      sequenciaTermo += 1;
      const termoGarantia: TermoGarantia = {
        codigoTermo: `GAR-${ordem.numero_os.replace(/^OS-/i, "")}-${String(sequenciaTermo).padStart(2, "0")}`,
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        clienteNome: ordem.cliente_nome,
        clienteCpfCnpj: ordem.cliente_cpf_cnpj,
        clienteWhatsapp: ordem.cliente_whatsapp,
        maquina: ordem.maquina,
        numeroSerie: ordem.numero_serie,
        laudoTecnico: ordem.laudo_tecnico,
        itensCobertos: ordem.itens_orcamento.map((item) => ({ ...item })),
        pagamento: pagamentoAprovado,
        dataRetirada: dataPagamento,
        dataValidadeGarantia: calcularDataValidadeGarantia(dataPagamento, DIAS_GARANTIA_LEGAL),
        diasGarantia: DIAS_GARANTIA_LEGAL,
        baseLegal: BASE_LEGAL_GARANTIA,
      };

      sequenciaHistorico += 1;
      const registroHistorico: HistoricoStatus = {
        id: `hist-entrega-${sequenciaHistorico}`,
        ordem_servico_id: ordem.id,
        status_anterior: "pronta",
        status_novo: "entregue",
        observacao: `OS quitada via ${METODO_PAGAMENTO_LABEL[metodo]} e Termo de Garantia ${termoGarantia.codigoTermo} emitido (90 dias).`,
        responsavel,
        data_mudanca: dataPagamento,
      };
      historico.push(registroHistorico);
      statusPorId.set(ordem.id, "entregue");
      fila.delete(ordem.id);

      return {
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        pagamento: pagamentoAprovado,
        termoGarantia,
        historico: registroHistorico,
      };
    },

    historicoRegistrado(): readonly HistoricoStatus[] {
      return historico.slice();
    },

    pagamentosRegistrados(): readonly Pagamento[] {
      return pagamentos.slice();
    },

    statusAtual(ordemId: string): StatusOS | undefined {
      return statusPorId.get(ordemId);
    },
  };
}
