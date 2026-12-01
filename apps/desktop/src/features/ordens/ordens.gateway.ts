import type { ItemOrcamento } from "@/features/orcamento/orcamento.model";
import type {
  ChecklistAcessorios,
  Cliente,
  Equipamento,
  LotacaoOficina,
  OrdemServico,
  Servico,
} from "@costuraos/shared";

export type ClienteResumoOs = Pick<Cliente, "id" | "nome" | "telefone" | "whatsapp">;

export interface AbrirOrdemInput {
  requestId: string;
  cliente_id: string;
  equipamento_id: string;
  servico_id: string;
  previsao_dia: string | null;
  defeito_relatado: string;
  acessorios: string | null;
  laudo: string;
  precoServico: number;
  itensExtras: ItemOrcamento[];
  desconto: number;
  aprovado: boolean;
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
