import type {
  ChecklistAcessorios,
  Cliente,
  Equipamento,
  LotacaoOficina,
  OrdemServico,
  Servico,
} from "@costuraos/shared";

export type ClienteResumoOs = Pick<Cliente, "id" | "nome" | "telefone" | "whatsapp">;

export interface ChecklistEntradaInput {
  pedal_eletrico: boolean;
  cabo_forca: boolean;
  caixa_bobina: boolean;
  quantidade_bobinas: number;
  calcador_instalado: boolean;
  calcadores_adicionais?: string | null;
  bastidores_bordar?: string | null;
  outros_itens?: string | null;
}

export interface AbrirOrdemInput {
  cliente_id: string;
  equipamento_id: string;
  servico_id: string;
  duracao_prevista_min?: number;
  previsao_entrega?: string | null;
  defeito_relatado: string;
  checklist: ChecklistEntradaInput;
  // RN01: confirmação explícita da conferência de acessórios na abertura.
  checklistConfirmado: boolean;
}

export interface OrdemAbertaResumo {
  ordem: OrdemServico;
  checklist: ChecklistAcessorios;
  cliente_nome: string;
  cliente_whatsapp: string | null;
  maquina: string;
  numero_serie: string | null;
  servico_nome: string;
}

// Contrato da tela de Abertura de OS (CSU03, CSU04, RF04–RF06, RN01, RN02, RN05).
export interface OrdensGateway {
  listarClientes(): Promise<ClienteResumoOs[]>;
  listarEquipamentosPorCliente(clienteId: string): Promise<Equipamento[]>;
  listarServicosAtivos(): Promise<Servico[]>;
  obterLotacao(): Promise<LotacaoOficina>;
  sugerirDiaBancada(duracaoMin: number): Promise<string | null>;
  abrirOrdem(input: AbrirOrdemInput): Promise<OrdemAbertaResumo>;
}
