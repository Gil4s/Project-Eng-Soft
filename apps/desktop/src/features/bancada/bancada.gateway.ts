import type { HistoricoStatus, StatusOS } from "@costuraos/shared";
import type { CapacidadeBancada, OrdemNaBancada } from "./bancada.model";

export interface MoverOrdemInput {
  ordemId: string;
  novoStatus: StatusOS;
  observacao?: string;
}

// Tudo o que o painel da bancada usa de fora. A tela depende só deste contrato.
// A implementação real chama as funções do Lucas (application/ e infrastructure/) e o Supabase;
// enquanto elas não existem, o painel usa a implementação em memória (bancada.gateway.memoria.ts).
export interface BancadaGateway {
  // OS abertas e as entregues recentes. A implementação real deve limitar as entregues
  // (por exemplo, às do dia) para a coluna não crescer sem fim.
  listarOrdens(): Promise<OrdemNaBancada[]>;

  // RN05: retorno das funções lotacao_oficina() e ocupacao_bancada(hoje, 1).
  obterCapacidade(): Promise<CapacidadeBancada>;

  // RN03 e RN04: próximos status permitidos a partir do status atual.
  transicoesPermitidas(status: StatusOS): readonly StatusOS[];

  // Muda o status e grava o histórico com o responsável (CSU05, ED1).
  // Rejeita com TransicaoNaoPermitidaError quando a regra não deixa (CSU05, E1).
  moverOrdem(input: MoverOrdemInput): Promise<HistoricoStatus>;
}

export class TransicaoNaoPermitidaError extends Error {
  readonly de: StatusOS;
  readonly para: StatusOS;

  constructor(de: StatusOS, para: StatusOS, mensagem: string) {
    super(mensagem);
    this.name = "TransicaoNaoPermitidaError";
    this.de = de;
    this.para = para;
  }
}
