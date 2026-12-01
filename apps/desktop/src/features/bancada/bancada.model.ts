import {
  STATUS_OS,
  type LotacaoOficina,
  type OcupacaoBancadaDia,
  type StatusOS,
  type TipoTempo,
} from "@costuraos/shared";

// O que o painel precisa saber de cada OS: a OS com o nome do cliente e a máquina já resolvidos,
// para a tela não fazer uma consulta por cartão.
export interface OrdemNaBancada {
  id: string;
  numero_os: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  duracao_prevista_min: number;
  previsao_entrega: string | null;
  cliente_nome: string;
  servico_nome?: string;
  valor_total?: number;
  maquina: string;
}

// As duas medidas de capacidade da RN05: espaço físico e tempo de bancada do dia.
export interface CapacidadeBancada {
  lotacao: LotacaoOficina;
  hoje: OcupacaoBancadaDia;
}

export interface AvisoCapacidade {
  ativo: boolean;
  motivos: string[];
}

// A entrega só acontece na tela de Entrega (CSU11), que confere os acessórios com o cliente (RN01).
export const STATUS_SO_PELA_ENTREGA: readonly StatusOS[] = ["entregue"];

// RN04: em Aguardando Peça o relógio de prazo para, então a OS não conta como atrasada.
// Nos estados finais o prazo de conserto já foi cumprido ou não se aplica.
const STATUS_SEM_PRAZO: readonly StatusOS[] = ["aguardando_peca", "pronta", "entregue", "recusada"];

export function agruparPorStatus(ordens: readonly OrdemNaBancada[]): Record<StatusOS, OrdemNaBancada[]> {
  const grupos = Object.fromEntries(STATUS_OS.map((status) => [status, [] as OrdemNaBancada[]])) as Record<
    StatusOS,
    OrdemNaBancada[]
  >;

  for (const ordem of ordens) {
    grupos[ordem.status].push(ordem);
  }

  // Quem vence antes aparece primeiro; OS sem previsão vão para o fim da coluna.
  for (const status of STATUS_OS) {
    grupos[status].sort(compararPorPrevisao);
  }

  return grupos;
}

function compararPorPrevisao(a: OrdemNaBancada, b: OrdemNaBancada): number {
  if (a.previsao_entrega === b.previsao_entrega) return a.numero_os.localeCompare(b.numero_os);
  if (a.previsao_entrega === null) return 1;
  if (b.previsao_entrega === null) return -1;
  return Date.parse(a.previsao_entrega) - Date.parse(b.previsao_entrega);
}

export function estaAtrasada(ordem: OrdemNaBancada, agora: Date): boolean {
  if (ordem.previsao_entrega === null || STATUS_SEM_PRAZO.includes(ordem.status)) return false;
  return Date.parse(ordem.previsao_entrega) < agora.getTime();
}

// RN05: o aviso aparece quando qualquer um dos dois limites é atingido. Ele não bloqueia nada.
export function avaliarCapacidade({ lotacao, hoje }: CapacidadeBancada): AvisoCapacidade {
  const motivos: string[] = [];

  if (lotacao.acima_do_limite) {
    motivos.push(`A oficina está com ${lotacao.maquinas_na_oficina} de ${lotacao.limite_maquinas} máquinas.`);
  }

  if (hoje.funciona && hoje.lotado) {
    motivos.push(
      `O tempo de bancada de hoje está tomado: ${formatarMinutos(hoje.minutos_ocupados)} de ${formatarMinutos(hoje.capacidade_min)}.`,
    );
  }

  return { ativo: motivos.length > 0, motivos };
}

export function formatarMinutos(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

// Agrupamento simplificado de 4 colunas para o balcão (v0.6.0):
// preserva todos os 8 status internos no banco/UML e reduz atrito visual na bancada.
export const COLUNAS_BANCADA_SIMPLIFICADA = [
  "entrada_orcamento",
  "em_conserto",
  "aguardando_peca",
  "pronta",
] as const;

export type ColunaBancadaSimplificada = (typeof COLUNAS_BANCADA_SIMPLIFICADA)[number];

export const COLUNA_BANCADA_LABEL: Record<ColunaBancadaSimplificada, string> = {
  entrada_orcamento: "Entrada e Orçamento",
  em_conserto: "Em Conserto",
  aguardando_peca: "Aguardando Peça",
  pronta: "Pronta",
};

export const SUBETAPA_ENTRADA_LABEL: Partial<Record<StatusOS, string>> = {
  recebida: "Chegou",
  diagnostico: "Em análise",
  aguardando_aprovacao: "Esperando cliente",
};

export interface GruposBancadaSimplificada {
  ativas: Record<ColunaBancadaSimplificada, OrdemNaBancada[]>;
  finalizadas: OrdemNaBancada[];
}

export function mapearStatusParaColunaSimplificada(status: StatusOS): ColunaBancadaSimplificada | null {
  switch (status) {
    case "recebida":
    case "diagnostico":
    case "aguardando_aprovacao":
      return "entrada_orcamento";
    case "em_bancada":
      return "em_conserto";
    case "aguardando_peca":
      return "aguardando_peca";
    case "pronta":
      return "pronta";
    case "entregue":
    case "recusada":
      return null;
  }
}

export function agruparPorColunaSimplificada(ordens: readonly OrdemNaBancada[]): GruposBancadaSimplificada {
  const ativas: Record<ColunaBancadaSimplificada, OrdemNaBancada[]> = {
    entrada_orcamento: [],
    em_conserto: [],
    aguardando_peca: [],
    pronta: [],
  };
  const finalizadas: OrdemNaBancada[] = [];

  for (const ordem of ordens) {
    const coluna = mapearStatusParaColunaSimplificada(ordem.status);
    if (coluna) {
      ativas[coluna].push(ordem);
    } else {
      finalizadas.push(ordem);
    }
  }

  for (const coluna of COLUNAS_BANCADA_SIMPLIFICADA) {
    ativas[coluna].sort(compararPorPrevisao);
  }
  finalizadas.sort(compararPorPrevisao);

  return { ativas, finalizadas };
}

/**
 * Indica se o cartão precisa avançar automaticamente de Recebida → Em Diagnóstico
 * antes de abrir o orçamento (evita um clique manual intermediário para o balconista).
 */
export function precisaIniciarDiagnosticoParaOrcamento(status: StatusOS): boolean {
  return status === "recebida";
}

// Arraste na bancada: cada coluna recebe um status. A entrada não recebe cartão de volta.
export const STATUS_AO_SOLTAR: Record<ColunaBancadaSimplificada, StatusOS | null> = {
  entrada_orcamento: null,
  em_conserto: "em_bancada",
  aguardando_peca: "aguardando_peca",
  pronta: "pronta",
};

// Status que a OS passa a ter se for solta na coluna, ou null quando a regra não deixa (RN03, RN04).
export function destinoDoArraste(
  coluna: ColunaBancadaSimplificada,
  permitidas: readonly StatusOS[],
): StatusOS | null {
  const alvo = STATUS_AO_SOLTAR[coluna];
  return alvo !== null && permitidas.includes(alvo) ? alvo : null;
}

export function motivoSemDestino(status: StatusOS): string {
  if (status === "recebida" || status === "diagnostico") {
    return "Falta o orçamento. Use o botão do cartão.";
  }
  if (status === "pronta") return "A entrega é feita pelo botão Registrar entrega.";
  if (status === "aguardando_aprovacao") return "Com o orçamento aprovado, solte em Em Conserto.";
  return "Solte em uma coluna destacada.";
}
