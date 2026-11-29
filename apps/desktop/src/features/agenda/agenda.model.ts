import { STATUS_OCUPA_BANCADA, type OcupacaoBancadaDia, type StatusOS } from "@costuraos/shared";
import type { OrdemNaAgenda } from "./agenda.gateway";

export type NivelCalorDia = "fechada" | "livre" | "baixo" | "medio" | "alto" | "critico";

export interface IntervaloGradeMensal {
  /** Domingo inicial da primeira semana visível do calendário (YYYY-MM-DD). */
  inicio: string;
  /** Quantidade total de células (sempre múltiplo de 7, entre 28 e 42). */
  dias: number;
  /** Quantidade de linhas/semanas na grade (4, 5 ou 6). */
  semanas: number;
}

export interface DiaGradeAgenda {
  diaIso: string;
  numeroDia: number;
  pertenceAoMes: boolean;
  eHoje: boolean;
  funciona: boolean;
  osAgendadas: number;
  minutosOcupados: number;
  capacidadeMin: number;
  minutosLivres: number;
  percentualOcupado: number;
  lotado: boolean;
  nivelCalor: NivelCalorDia;
  ordens: OrdemNaAgenda[];
}

const STATUS_FINALIZADOS: readonly StatusOS[] = ["entregue", "recusada"];
// RN04: em Aguardando Peça o prazo é pausado; em Pronta o reparo já foi concluído.
const STATUS_SEM_ATRASO: readonly StatusOS[] = ["aguardando_peca", "pronta", "entregue", "recusada"];

export function formatarDiaIsoLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

export function extrairDiaIsoLocal(iso: string | null): string | null {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;
  return formatarDiaIsoLocal(data);
}

function inicioDoDiaLocalMs(agora: Date): number {
  return new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 0, 0, 0, 0).getTime();
}

function compararOrdensPorPrevisao(a: OrdemNaAgenda, b: OrdemNaAgenda): number {
  const ta = a.previsao_entrega ? Date.parse(a.previsao_entrega) : Number.NaN;
  const tb = b.previsao_entrega ? Date.parse(b.previsao_entrega) : Number.NaN;
  const aValido = !Number.isNaN(ta);
  const bValido = !Number.isNaN(tb);

  if (aValido && bValido && ta !== tb) return ta - tb;
  if (aValido !== bValido) return aValido ? -1 : 1;
  return a.numero_os.localeCompare(b.numero_os);
}

/**
 * Calcula o intervalo domingo→sábado que cobre integralmente o mês (`mes` de 1 a 12).
 * Usa meio-dia local para evitar deslocamentos em transições de horário de verão.
 */
export function calcularIntervaloGradeMensal(ano: number, mes: number): IntervaloGradeMensal {
  const primeiroDiaMes = new Date(ano, mes - 1, 1, 12, 0, 0, 0);
  const ultimoDiaMes = new Date(ano, mes, 0, 12, 0, 0, 0);

  const offsetInicio = primeiroDiaMes.getDay(); // 0 = domingo
  const offsetFim = 6 - ultimoDiaMes.getDay(); // 6 = sábado

  const inicioGrade = new Date(ano, mes - 1, 1 - offsetInicio, 12, 0, 0, 0);
  const totalDias = ultimoDiaMes.getDate() + offsetInicio + offsetFim;

  return {
    inicio: formatarDiaIsoLocal(inicioGrade),
    dias: totalDias,
    semanas: Math.ceil(totalDias / 7),
  };
}

/**
 * Determina a intensidade do mapa de calor do dia (progressão até vermelho conforme pedidos e carga):
 * - fechada: oficina não funciona neste dia
 * - livre: sem pedidos nem minutos ocupados
 * - baixo: 1 pedido ou carga baixa (< 35%)
 * - medio: 2-3 pedidos ou carga moderada (35%–64%)
 * - alto: 4 pedidos ou carga alta (65%–89%)
 * - critico: 5+ pedidos, >= 90% ou bancada lotada
 */
export function calcularNivelCalorDia(
  ocupacao: Pick<
    OcupacaoBancadaDia,
    "funciona" | "os_agendadas" | "minutos_ocupados" | "capacidade_min" | "lotado"
  > | null,
  qtdOrdensNoDia = 0,
): NivelCalorDia {
  if (ocupacao && !ocupacao.funciona) return "fechada";

  const pedidos = Math.max(ocupacao?.os_agendadas ?? 0, qtdOrdensNoDia);
  const minutos = ocupacao?.minutos_ocupados ?? 0;
  const capacidade = ocupacao?.capacidade_min ?? 0;
  const percentual = capacidade > 0 ? Math.round((minutos / capacidade) * 100) : 0;

  if (pedidos === 0 && minutos === 0) return "livre";
  if (Boolean(ocupacao?.lotado) || percentual >= 90 || pedidos >= 5) return "critico";
  if (percentual >= 65 || pedidos >= 4) return "alto";
  if (percentual >= 35 || pedidos >= 2) return "medio";
  return "baixo";
}

/**
 * Monta a grade mensal completa (7 colunas Dom–Sáb) combinando a ocupação diária do banco
 * com as ordens ativas da oficina para exibição no mapa de calor e no modal de demandas do dia.
 */
export function gerarGradeMensal(
  ano: number,
  mes: number,
  diasOcupacao: readonly OcupacaoBancadaDia[],
  ordens: readonly OrdemNaAgenda[],
  agora: Date = new Date(),
): DiaGradeAgenda[] {
  const { inicio, dias } = calcularIntervaloGradeMensal(ano, mes);
  const [anoInicio, mesInicio, diaInicio] = inicio.split("-").map(Number);
  const hojeIso = formatarDiaIsoLocal(agora);

  const ocupacaoPorDia = new Map<string, OcupacaoBancadaDia>();
  for (const item of diasOcupacao) {
    ocupacaoPorDia.set(item.dia, item);
  }

  const ordensPorDia = new Map<string, OrdemNaAgenda[]>();
  for (const ordem of ordens) {
    const chave = extrairDiaIsoLocal(ordem.previsao_entrega);
    if (!chave) continue;
    const lista = ordensPorDia.get(chave) ?? [];
    lista.push(ordem);
    ordensPorDia.set(chave, lista);
  }

  for (const lista of ordensPorDia.values()) {
    lista.sort(compararOrdensPorPrevisao);
  }

  const grade: DiaGradeAgenda[] = [];
  for (let i = 0; i < dias; i++) {
    const dataAtual = new Date(anoInicio!, mesInicio! - 1, diaInicio! + i, 12, 0, 0, 0);
    const diaIso = formatarDiaIsoLocal(dataAtual);
    const ocupacao = ocupacaoPorDia.get(diaIso) ?? null;
    const ordensDia = ordensPorDia.get(diaIso) ?? [];

    const funciona = ocupacao ? ocupacao.funciona : dataAtual.getDay() !== 0;
    const minutosOcupados = ocupacao?.minutos_ocupados ?? 0;
    const capacidadeMin = ocupacao?.capacidade_min ?? 0;
    const minutosLivres = ocupacao?.minutos_livres ?? 0;
    const percentualOcupado =
      capacidadeMin > 0 ? Math.min(Math.round((minutosOcupados / capacidadeMin) * 100), 100) : 0;
    const osAgendadas = Math.max(ocupacao?.os_agendadas ?? 0, ordensDia.length);
    const lotado = Boolean(ocupacao?.lotado);

    grade.push({
      diaIso,
      numeroDia: dataAtual.getDate(),
      pertenceAoMes: dataAtual.getFullYear() === ano && dataAtual.getMonth() + 1 === mes,
      eHoje: diaIso === hojeIso,
      funciona,
      osAgendadas,
      minutosOcupados,
      capacidadeMin,
      minutosLivres,
      percentualOcupado,
      lotado,
      nivelCalor: calcularNivelCalorDia(
        ocupacao ?? {
          funciona,
          os_agendadas: ordensDia.length,
          minutos_ocupados: 0,
          capacidade_min: 0,
          lotado: false,
        },
        ordensDia.length,
      ),
      ordens: ordensDia,
    });
  }

  return grade;
}

/**
 * Seleciona as próximas entregas ativas a partir do início do dia atual, em ordem cronológica.
 * Se uma nova OS for cadastrada com previsão anterior às exibidas, ela entra automaticamente na frente.
 */
export function selecionarProximasEntregas(
  ordens: readonly OrdemNaAgenda[],
  agora: Date = new Date(),
  limite = 3,
): OrdemNaAgenda[] {
  const inicioHoje = inicioDoDiaLocalMs(agora);

  return ordens
    .filter((ordem) => {
      if (STATUS_FINALIZADOS.includes(ordem.status)) return false;
      if (!ordem.previsao_entrega) return false;
      const ts = Date.parse(ordem.previsao_entrega);
      return !Number.isNaN(ts) && ts >= inicioHoje;
    })
    .sort(compararOrdensPorPrevisao)
    .slice(0, Math.max(limite, 0));
}

/**
 * Lista ordens ativas em atraso (previsão anterior ao dia atual), respeitando RN04 (Aguardando Peça pausa prazo).
 */
export function listarEntregasAtrasadas(
  ordens: readonly OrdemNaAgenda[],
  agora: Date = new Date(),
): OrdemNaAgenda[] {
  const inicioHoje = inicioDoDiaLocalMs(agora);

  return ordens
    .filter((ordem) => {
      if (STATUS_SEM_ATRASO.includes(ordem.status)) return false;
      if (!ordem.previsao_entrega) return false;
      const ts = Date.parse(ordem.previsao_entrega);
      return !Number.isNaN(ts) && ts < inicioHoje;
    })
    .sort(compararOrdensPorPrevisao);
}

/** Soma a carga prevista apenas das ordens que ainda ocupam tempo na bancada (RF08). */
export function calcularCargaFilaMinutos(ordens: readonly OrdemNaAgenda[]): number {
  const ativosBancada = new Set<StatusOS>(STATUS_OCUPA_BANCADA);
  return ordens.reduce(
    (soma, ordem) => (ativosBancada.has(ordem.status) ? soma + ordem.duracao_prevista_min : soma),
    0,
  );
}

/** Define a rota mais direta para atuar sobre uma OS listada na Agenda. */
export function destinoOrdemNaAgenda(ordem: OrdemNaAgenda): string {
  const status: StatusOS = ordem.status;
  if (status === "diagnostico" || status === "aguardando_aprovacao") {
    return `/orcamento?os=${encodeURIComponent(ordem.id)}`;
  }
  if (status === "pronta" || status === "recusada") {
    return `/entrega?os=${encodeURIComponent(ordem.id)}`;
  }
  return "/bancada";
}
