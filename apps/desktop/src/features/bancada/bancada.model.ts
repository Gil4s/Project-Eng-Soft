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
