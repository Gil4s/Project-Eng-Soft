import type { OrdemParaEntrega, ResultadoConferenciaDevolucao } from "./entrega.model";

export interface ConfirmarDevolucaoInput {
  ordemId: string;
  // Chaves dos itens do checklist de entrada que foram conferidos com o cliente (RN01).
  itensConferidos: readonly string[];
}

// Contrato da tela de Entrega (CSU11). Enquanto o adaptador real do Supabase não entra,
// a tela usa a implementação em memória (entrega.gateway.memoria.ts).
export interface EntregaGateway {
  listarOrdensParaEntrega(): Promise<OrdemParaEntrega[]>;

  // RN01: exige todos os itens de entrada conferidos.
  // Se a OS estiver "pronta", registra conferido_devolucao_em e encaminha para pagamento/garantia (CSU09/CSU10).
  // Se estiver "recusada", encerra direto para "entregue" sem cobrança e sem termo de garantia (RN06).
  confirmarDevolucao(input: ConfirmarDevolucaoInput): Promise<ResultadoConferenciaDevolucao>;
}

export class DevolucaoIncompletaError extends Error {
  readonly itensFaltantes: readonly string[];

  constructor(itensFaltantes: readonly string[]) {
    super("Confira todos os acessórios registrados na entrada antes de confirmar a devolução (RN01).");
    this.name = "DevolucaoIncompletaError";
    this.itensFaltantes = itensFaltantes;
  }
}

export class OrdemEntregaNaoEncontradaError extends Error {
  constructor(ordemId: string) {
    super(`A ordem de serviço ${ordemId} não está mais disponível na fila de entrega.`);
    this.name = "OrdemEntregaNaoEncontradaError";
  }
}
