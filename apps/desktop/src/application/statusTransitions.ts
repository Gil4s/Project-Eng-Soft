import { STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";

// RN03 e RN04: transições válidas do ciclo de vida da OS (CSU05).
// Em "aguardando_peca" o prazo é pausado e a OS retorna para "em_bancada" quando a peça chega.
export const TRANSICOES_PERMITIDAS: Record<StatusOS, readonly StatusOS[]> = {
  recebida: ["diagnostico"],
  diagnostico: ["aguardando_aprovacao"],
  aguardando_aprovacao: ["em_bancada", "recusada"],
  em_bancada: ["pronta", "aguardando_peca"],
  aguardando_peca: ["em_bancada"],
  pronta: ["entregue"],
  recusada: ["entregue"],
  entregue: [],
};

export function transicoesPermitidas(status: StatusOS): readonly StatusOS[] {
  return TRANSICOES_PERMITIDAS[status];
}

export function podeTransicionar(de: StatusOS, para: StatusOS): boolean {
  return TRANSICOES_PERMITIDAS[de].includes(para);
}

export function mensagemTransicaoInvalida(numeroOs: string, de: StatusOS, para: StatusOS): string {
  return `A OS ${numeroOs} não pode ir de ${STATUS_OS_LABEL[de]} para ${STATUS_OS_LABEL[para]}.`;
}
