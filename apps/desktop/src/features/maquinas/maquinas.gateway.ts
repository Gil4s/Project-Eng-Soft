import type { Cliente, Equipamento, StatusOS, TipoItem, TipoMaquina } from "@costuraos/shared";

export interface MaquinaComCliente extends Equipamento {
  cliente_nome: string;
  cliente_whatsapp: string | null;
}

export type ClienteOpcao = Pick<Cliente, "id" | "nome" | "whatsapp">;

export interface ItemHistoricoMaquina {
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  subtotal: number;
}

export interface HistoricoOrdemMaquina {
  id: string;
  numero_os: string;
  status: StatusOS;
  defeito_relatado: string;
  laudo_tecnico: string | null;
  servico_nome: string;
  data_entrada: string;
  data_conclusao: string | null;
  valor_total: number;
  itens: ItemHistoricoMaquina[];
}

export interface SalvarMaquinaInput {
  cliente_id: string;
  tipo_maquina: TipoMaquina;
  marca: string;
  modelo: string;
  numero_serie?: string | null;
  estado_conservacao?: string | null;
}

// Contrato da tela de Máquinas (CSU02, RF03, RF14).
export interface MaquinasGateway {
  listarMaquinas(termo?: string): Promise<MaquinaComCliente[]>;
  listarClientesOpcoes(): Promise<ClienteOpcao[]>;
  criarMaquina(input: SalvarMaquinaInput): Promise<Equipamento>;
  atualizarMaquina(id: string, input: SalvarMaquinaInput): Promise<Equipamento>;
  obterHistoricoMaquina(equipamentoId: string): Promise<HistoricoOrdemMaquina[]>;
}
