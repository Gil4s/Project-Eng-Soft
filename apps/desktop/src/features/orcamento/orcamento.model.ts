import type { TipoItem } from "@costuraos/shared";

// Status em que a OS passa por esta tela (CSU06): com o laudo a fazer ou à espera da decisão do cliente.
export type StatusOrcamento = "diagnostico" | "aguardando_aprovacao";

export interface OrdemParaOrcamento {
  id: string;
  numero_os: string;
  status: StatusOrcamento;
  cliente_nome: string;
  maquina: string;
  defeito_relatado: string;
}

// Linha do orçamento como a tela edita: sem id nem subtotal, que são do banco e do cálculo.
export interface ItemOrcamento {
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valor_unitario: number;
}

export interface Orcamento {
  laudo_tecnico: string;
  itens: ItemOrcamento[];
  valor_desconto: number;
}

// Mesmos nomes das colunas de ordens_servico, para a gravação ser direta.
export interface TotaisOrcamento {
  subtotais: number[];
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  valor_total: number;
}

export type DecisaoCliente = "aprovado" | "recusado";

const formatoReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarReais(valor: number): string {
  // Intl usa espaço não separável depois de "R$"; trocamos por espaço comum para leitores de tela e testes.
  return formatoReais.format(valor).replace(/ /g, " ");
}

export function arredondarCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}
