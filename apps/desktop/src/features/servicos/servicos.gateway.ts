import type { ConfiguracaoOficina, Servico, TipoTempo } from "@costuraos/shared";

export interface CriarServicoInput {
  nome: string;
  classificacao_tempo: TipoTempo;
  duracao_minutos: number;
  preco_base: number;
}

export interface AtualizarServicoInput extends CriarServicoInput {
  id: string;
}

export interface AtualizarConfiguracaoInput {
  capacidade_diaria_min: number;
  limite_maquinas_simultaneas: number;
  dias_funcionamento: number[];
  fuso_horario: string;
}

// Contrato da tela de Serviços e Capacidade (CSU12 / RN02 / RN05).
export interface ServicosGateway {
  listarServicos(): Promise<Servico[]>;
  criarServico(input: CriarServicoInput): Promise<Servico>;
  atualizarServico(input: AtualizarServicoInput): Promise<Servico>;
  alternarAtivo(id: string, ativo: boolean): Promise<Servico>;
  obterConfiguracao(): Promise<ConfiguracaoOficina>;
  atualizarConfiguracao(input: AtualizarConfiguracaoInput): Promise<ConfiguracaoOficina>;
}
