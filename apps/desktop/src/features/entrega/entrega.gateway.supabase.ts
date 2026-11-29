import type {
  ChecklistAcessorios,
  HistoricoStatus,
  Pagamento,
  SupabaseClient,
  TipoItem,
} from "@costuraos/shared";
import { extrairRelacao, formatarNomeMaquina, obterResponsavelAtual } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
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
  type ItemEntregaResumo,
  type OrdemParaEntrega,
  type ResultadoConferenciaDevolucao,
  type ResultadoQuitacaoEntrega,
  type StatusEntrega,
  type TermoGarantia,
} from "./entrega.model";

interface LinhaOrdemEntrega {
  id: string;
  numero_os: string;
  status: StatusEntrega;
  laudo_tecnico: string | null;
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  valor_total: number;
  data_entrada: string;
  clientes:
    | { nome: string; cpf_cnpj: string | null; whatsapp: string | null }
    | { nome: string; cpf_cnpj: string | null; whatsapp: string | null }[]
    | null;
  equipamentos:
    | { marca: string; modelo: string; numero_serie: string | null }
    | { marca: string; modelo: string; numero_serie: string | null }[]
    | null;
  checklists_acessorios: ChecklistAcessorios | ChecklistAcessorios[] | null;
  itens_servico_peca:
    | { tipo: TipoItem; descricao: string; quantidade: number; valor_unitario: number; subtotal: number }[]
    | null;
}

const SELECT_ORDEM_ENTREGA =
  "id, numero_os, status, laudo_tecnico, valor_servicos, valor_pecas, valor_desconto, valor_total, data_entrada, clientes(nome, cpf_cnpj, whatsapp), equipamentos(marca, modelo, numero_serie), checklists_acessorios(*), itens_servico_peca(tipo, descricao, quantidade, valor_unitario, subtotal)";

export interface OpcoesEntregaGatewaySupabase {
  getClient?: () => SupabaseClient;
  agora?: () => Date;
}

function mapearOrdemEntrega(linha: LinhaOrdemEntrega): OrdemParaEntrega {
  const cliente = extrairRelacao(linha.clientes);
  const equipamento = extrairRelacao(linha.equipamentos);
  const checklistBruto = extrairRelacao(linha.checklists_acessorios);

  const checklist: ChecklistAcessorios = checklistBruto
    ? {
        ...checklistBruto,
        quantidade_bobinas: Number(checklistBruto.quantidade_bobinas ?? 0),
      }
    : {
        id: "",
        ordem_servico_id: linha.id,
        pedal_eletrico: false,
        cabo_forca: false,
        caixa_bobina: false,
        quantidade_bobinas: 0,
        calcador_instalado: false,
        calcadores_adicionais: null,
        bastidores_bordar: null,
        outros_itens: null,
        conferido_entrada_em: linha.data_entrada,
        conferido_devolucao_em: null,
      };

  const itens: ItemEntregaResumo[] = (linha.itens_servico_peca ?? []).map((item) => ({
    tipo: item.tipo,
    descricao: item.descricao,
    quantidade: Number(item.quantidade),
    valor_unitario: Number(item.valor_unitario),
    subtotal: Number(item.subtotal),
  }));

  return {
    id: linha.id,
    numero_os: linha.numero_os,
    status: linha.status,
    cliente_nome: cliente?.nome ?? "Cliente não identificado",
    cliente_cpf_cnpj: cliente?.cpf_cnpj ?? null,
    cliente_whatsapp: cliente?.whatsapp ?? null,
    maquina: formatarNomeMaquina(equipamento),
    numero_serie: equipamento?.numero_serie ?? null,
    laudo_tecnico: linha.laudo_tecnico,
    itens_orcamento: itens,
    valor_servicos: Number(linha.valor_servicos ?? 0),
    valor_pecas: Number(linha.valor_pecas ?? 0),
    valor_desconto: Number(linha.valor_desconto ?? 0),
    valor_total: Number(linha.valor_total ?? 0),
    data_entrada: linha.data_entrada,
    checklist,
  };
}

function gerarIdSandbox(metodo: string, agora: Date): string {
  const sufixo = `${agora.getTime().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 5)}`;
  return `mp-sbx-${metodo.replace("_", "-")}-${sufixo}`;
}

export function criarEntregaGatewaySupabase({
  getClient = getSupabaseClient,
  agora = () => new Date(),
}: OpcoesEntregaGatewaySupabase = {}): EntregaGateway {
  async function buscarOrdemFila(client: SupabaseClient, ordemId: string): Promise<OrdemParaEntrega> {
    const { data, error } = await client
      .from("ordens_servico")
      .select(SELECT_ORDEM_ENTREGA)
      .eq("id", ordemId)
      .in("status", ["pronta", "recusada"])
      .maybeSingle();

    if (error) {
      throw new Error(`Não foi possível consultar a ordem de serviço: ${error.message}`);
    }
    if (!data) {
      throw new OrdemEntregaNaoEncontradaError(ordemId);
    }

    return mapearOrdemEntrega(data as LinhaOrdemEntrega);
  }

  function exigirProntaConferida(ordem: OrdemParaEntrega): void {
    if (ordem.status !== "pronta") {
      throw new PagamentoNaoPermitidoError(
        "OS recusada não gera cobrança de reparo nem emissão de termo de garantia (RN06).",
      );
    }
    if (!ordem.checklist.conferido_devolucao_em) {
      throw new DevolucaoNaoConferidaError();
    }
  }

  return {
    async listarOrdensParaEntrega(): Promise<OrdemParaEntrega[]> {
      const client = getClient();
      const { data, error } = await client
        .from("ordens_servico")
        .select(SELECT_ORDEM_ENTREGA)
        .in("status", ["pronta", "recusada"])
        .order("atualizado_em", { ascending: false });

      if (error) {
        throw new Error(`Não foi possível carregar a fila de entrega: ${error.message}`);
      }

      return ((data ?? []) as LinhaOrdemEntrega[]).map(mapearOrdemEntrega);
    },

    async confirmarDevolucao({
      ordemId,
      itensConferidos,
    }: ConfirmarDevolucaoInput): Promise<ResultadoConferenciaDevolucao> {
      const client = getClient();
      const ordem = await buscarOrdemFila(client, ordemId);

      const itensEsperados = extrairItensChecklistEntrada(ordem.checklist);
      const marcados = new Set(itensConferidos);
      const faltantes = itensEsperados.filter((item) => !marcados.has(item.chave)).map((item) => item.rotulo);

      if (faltantes.length > 0) {
        throw new DevolucaoIncompletaError(faltantes);
      }

      const conferidoDevolucaoEm = agora().toISOString();
      if (ordem.checklist.id) {
        const { error: erroChecklist } = await client
          .from("checklists_acessorios")
          .update({ conferido_devolucao_em: conferidoDevolucaoEm })
          .eq("id", ordem.checklist.id);

        if (erroChecklist) {
          throw new Error(`Não foi possível salvar a conferência de devolução: ${erroChecklist.message}`);
        }
      }

      if (ordem.status === "recusada") {
        const { error: erroStatus } = await client
          .from("ordens_servico")
          .update({ status: "entregue", data_conclusao: conferidoDevolucaoEm })
          .eq("id", ordem.id);

        if (erroStatus) {
          throw new Error(`Não foi possível encerrar a OS recusada: ${erroStatus.message}`);
        }

        const responsavel = await obterResponsavelAtual(client);
        const { data: historico, error: erroHistorico } = await client
          .from("historico_status")
          .insert({
            ordem_servico_id: ordem.id,
            status_anterior: "recusada",
            status_novo: "entregue",
            observacao: "Devolução conferida no balcão sem cobrança e sem termo de garantia (OS recusada).",
            responsavel,
            data_mudanca: conferidoDevolucaoEm,
          })
          .select("*")
          .single();

        if (erroHistorico || !historico) {
          throw new Error(
            `OS encerrada, mas falhou ao registrar histórico: ${erroHistorico?.message ?? "erro desconhecido"}`,
          );
        }

        return {
          proximoPasso: "entregue_sem_cobranca",
          ordemId: ordem.id,
          numeroOs: ordem.numero_os,
          conferidoDevolucaoEm,
          historico: historico as HistoricoStatus,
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
      const client = getClient();
      const ordem = await buscarOrdemFila(client, ordemId);
      exigirProntaConferida(ordem);

      const criadoEm = agora().toISOString();
      const idGatewaySandbox = gerarIdSandbox(metodo, agora());

      const { data: pagamento, error: erroPagamento } = await client
        .from("pagamentos")
        .insert({
          ordem_servico_id: ordem.id,
          metodo,
          status: "pendente",
          id_gateway_sandbox: idGatewaySandbox,
          valor: ordem.valor_total,
          data_pagamento: criadoEm,
        })
        .select("*")
        .single();

      if (erroPagamento || !pagamento) {
        throw new Error(
          `Não foi possível iniciar a cobrança no Sandbox: ${erroPagamento?.message ?? "erro desconhecido"}`,
        );
      }

      return {
        pagamentoId: (pagamento as Pagamento).id,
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
      const client = getClient();
      const ordem = await buscarOrdemFila(client, ordemId);
      exigirProntaConferida(ordem);

      const dataPagamento = agora().toISOString();
      const gatewayId = metodo === "dinheiro" ? null : (idGatewaySandbox ?? gerarIdSandbox(metodo, agora()));

      if (simularRecusa) {
        if (gatewayId) {
          const { data: atualizado } = await client
            .from("pagamentos")
            .update({ status: "recusado", data_pagamento: dataPagamento })
            .eq("ordem_servico_id", ordem.id)
            .eq("id_gateway_sandbox", gatewayId)
            .select("id")
            .maybeSingle();

          if (!atualizado) {
            await client.from("pagamentos").insert({
              ordem_servico_id: ordem.id,
              metodo,
              status: "recusado",
              id_gateway_sandbox: gatewayId,
              valor: ordem.valor_total,
              data_pagamento: dataPagamento,
            });
          }
        } else {
          await client.from("pagamentos").insert({
            ordem_servico_id: ordem.id,
            metodo,
            status: "recusado",
            id_gateway_sandbox: null,
            valor: ordem.valor_total,
            data_pagamento: dataPagamento,
          });
        }
        throw new PagamentoRecusadoError(gatewayId);
      }

      let pagamentoAprovado: Pagamento | null = null;
      if (gatewayId) {
        const { data: atualizado, error: erroUpdate } = await client
          .from("pagamentos")
          .update({ status: "aprovado", data_pagamento: dataPagamento })
          .eq("ordem_servico_id", ordem.id)
          .eq("id_gateway_sandbox", gatewayId)
          .select("*")
          .maybeSingle();

        if (erroUpdate) {
          throw new Error(`Não foi possível atualizar o pagamento no Sandbox: ${erroUpdate.message}`);
        }
        if (atualizado) {
          pagamentoAprovado = {
            ...(atualizado as Pagamento),
            valor: Number((atualizado as Pagamento).valor),
          };
        }
      }

      if (!pagamentoAprovado) {
        const { data: inserido, error: erroInsert } = await client
          .from("pagamentos")
          .insert({
            ordem_servico_id: ordem.id,
            metodo,
            status: "aprovado",
            id_gateway_sandbox: gatewayId,
            valor: ordem.valor_total,
            data_pagamento: dataPagamento,
          })
          .select("*")
          .single();

        if (erroInsert || !inserido) {
          throw new Error(
            `Não foi possível registrar o pagamento: ${erroInsert?.message ?? "erro desconhecido"}`,
          );
        }

        pagamentoAprovado = {
          ...(inserido as Pagamento),
          valor: Number((inserido as Pagamento).valor),
        };
      }

      const { error: erroStatus } = await client
        .from("ordens_servico")
        .update({ status: "entregue", data_conclusao: dataPagamento })
        .eq("id", ordem.id);

      if (erroStatus) {
        throw new Error(`Pagamento gravado, mas falhou ao encerrar a OS: ${erroStatus.message}`);
      }

      const codigoTermo = `GAR-${ordem.numero_os.replace(/^OS-/i, "")}-${pagamentoAprovado.id.slice(0, 4).toUpperCase()}`;
      const termoGarantia: TermoGarantia = {
        codigoTermo,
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

      const responsavel = await obterResponsavelAtual(client);
      const { data: historico, error: erroHistorico } = await client
        .from("historico_status")
        .insert({
          ordem_servico_id: ordem.id,
          status_anterior: "pronta",
          status_novo: "entregue",
          observacao: `OS quitada via ${METODO_PAGAMENTO_LABEL[metodo]} e Termo de Garantia ${termoGarantia.codigoTermo} emitido (90 dias).`,
          responsavel,
          data_mudanca: dataPagamento,
        })
        .select("*")
        .single();

      if (erroHistorico || !historico) {
        throw new Error(
          `OS quitada, mas falhou ao registrar histórico: ${erroHistorico?.message ?? "erro desconhecido"}`,
        );
      }

      return {
        ordemId: ordem.id,
        numeroOs: ordem.numero_os,
        pagamento: pagamentoAprovado,
        termoGarantia,
        historico: historico as HistoricoStatus,
      };
    },
  };
}
