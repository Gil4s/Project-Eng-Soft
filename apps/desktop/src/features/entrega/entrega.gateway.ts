import type { MetodoPagamento } from "@costuraos/shared";
import type {
  CobrancaSandboxPendente,
  MetodoPagamentoSandbox,
  OrdemParaEntrega,
  ResultadoConferenciaDevolucao,
  ResultadoQuitacaoEntrega,
} from "./entrega.model";

export interface ConfirmarDevolucaoInput {
  ordemId: string;
  // Chaves dos itens do checklist de entrada que foram conferidos com o cliente (RN01).
  itensConferidos: readonly string[];
}

export interface IniciarPagamentoSandboxInput {
  ordemId: string;
  metodo: MetodoPagamentoSandbox;
}

export interface ConfirmarPagamentoInput {
  ordemId: string;
  metodo: MetodoPagamento;
  idGatewaySandbox?: string | null;
  // Usado em demonstração/testes do ambiente Sandbox (RN08) para simular recusa do gateway.
  simularRecusa?: boolean;
}

// Contrato da tela de Entrega (CSU09, CSU10, CSU11). Enquanto o adaptador real do Supabase/Mercado Pago
// não entra, a tela usa a implementação em memória (entrega.gateway.memoria.ts).
export interface EntregaGateway {
  listarOrdensParaEntrega(): Promise<OrdemParaEntrega[]>;

  // RN01: exige todos os itens de entrada conferidos.
  // Se a OS estiver "pronta", registra conferido_devolucao_em e encaminha para pagamento/garantia (CSU09/CSU10).
  // Se estiver "recusada", encerra direto para "entregue" sem cobrança e sem termo de garantia (RN06).
  confirmarDevolucao(input: ConfirmarDevolucaoInput): Promise<ResultadoConferenciaDevolucao>;

  // CSU09 / RN08: cria cobrança pendente no Sandbox (PIX com QR Code ou Cartão).
  iniciarPagamentoSandbox(input: IniciarPagamentoSandboxInput): Promise<CobrancaSandboxPendente>;

  // CSU09 + CSU10 + RN06: confirma a liquidação (dinheiro ou webhook Sandbox), emite o Termo de Garantia
  // de 90 dias e transiciona a OS de "pronta" para "entregue".
  confirmarPagamento(input: ConfirmarPagamentoInput): Promise<ResultadoQuitacaoEntrega>;
}

export class DevolucaoIncompletaError extends Error {
  readonly itensFaltantes: readonly string[];

  constructor(itensFaltantes: readonly string[]) {
    super("Confira todos os acessórios registrados na entrada antes de confirmar a devolução (RN01).");
    this.name = "DevolucaoIncompletaError";
    this.itensFaltantes = itensFaltantes;
  }
}

export class DevolucaoNaoConferidaError extends Error {
  constructor() {
    super("Confirme a devolução dos acessórios antes de registrar o pagamento da OS (RN01).");
    this.name = "DevolucaoNaoConferidaError";
  }
}

export class PagamentoNaoPermitidoError extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "PagamentoNaoPermitidoError";
  }
}

export class PagamentoRecusadoError extends Error {
  readonly idGatewaySandbox: string | null;

  constructor(idGatewaySandbox: string | null = null) {
    super(
      "Pagamento recusado pelo Sandbox do Mercado Pago. Tente novamente ou escolha outra forma de pagamento.",
    );
    this.name = "PagamentoRecusadoError";
    this.idGatewaySandbox = idGatewaySandbox;
  }
}

export class OrdemEntregaNaoEncontradaError extends Error {
  constructor(ordemId: string) {
    super(`A ordem de serviço ${ordemId} não está mais disponível na fila de entrega.`);
    this.name = "OrdemEntregaNaoEncontradaError";
  }
}
