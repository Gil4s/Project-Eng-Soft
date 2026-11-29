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

// Contrato somente leitura da agenda diária da bancada (RF08).
export interface AgendaGateway {
  carregarAgenda(dias?: number): Promise<DadosAgendaTecnico>;
}
