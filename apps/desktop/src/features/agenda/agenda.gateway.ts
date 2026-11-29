import type { LotacaoOficina, OcupacaoBancadaDia, StatusOS, TipoTempo } from "@costuraos/shared";

export interface OrdemNaAgenda {
  id: string;
  numero_os: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  duracao_prevista_min: number;
  previsao_entrega: string | null;
  cliente_nome: string;
  maquina: string;
  servico_nome: string;
}

export interface DadosAgendaTecnico {
  lotacao: LotacaoOficina;
  dias: OcupacaoBancadaDia[];
  ordens: OrdemNaAgenda[];
}

export interface PeriodoAgenda {
  /** Data inicial no formato YYYY-MM-DD (padrão: hoje no fuso da oficina). */
  inicio?: string;
  /** Quantidade de dias consultados (1 a 90; padrão: 14). */
  dias?: number;
}

// Contrato somente leitura da agenda diária/mensal da bancada (RF08).
export interface AgendaGateway {
  carregarAgenda(periodo?: number | PeriodoAgenda): Promise<DadosAgendaTecnico>;
}
