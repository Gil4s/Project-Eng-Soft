// Uma interface por tabela de supabase/migrations, com os mesmos nomes de coluna.
// Datas chegam do Supabase como string ISO; valores NUMERIC chegam como number.
import type { MetodoPagamento, StatusOS, StatusPagamento, TipoItem, TipoMaquina, TipoTempo } from "./enums";

export interface Cliente {
  id: string;
  nome: string;
  telefone: string;
  whatsapp: string;
  cpf_cnpj: string | null;
  endereco: string | null;
  criado_em: string;
  atualizado_em: string;
}

export interface Equipamento {
  id: string;
  cliente_id: string;
  tipo_maquina: TipoMaquina;
  marca: string;
  modelo: string;
  numero_serie: string | null;
  estado_conservacao: string | null;
  criado_em: string;
}

export interface OrdemServico {
  id: string;
  numero_os: string;
  cliente_id: string;
  equipamento_id: string;
  status: StatusOS;
  classificacao_tempo: TipoTempo;
  defeito_relatado: string;
  laudo_tecnico: string | null;
  data_entrada: string;
  previsao_entrega: string | null;
  data_conclusao: string | null;
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  valor_total: number;
  atualizado_em: string;
}

export interface ChecklistAcessorios {
  id: string;
  ordem_servico_id: string;
  pedal_eletrico: boolean;
  cabo_forca: boolean;
  caixa_bobina: boolean;
  quantidade_bobinas: number;
  calcador_instalado: boolean;
  calcadores_adicionais: string | null;
  bastidores_bordar: string | null;
  outros_itens: string | null;
  conferido_entrada_em: string;
  conferido_devolucao_em: string | null;
}

export interface ItemServicoPeca {
  id: string;
  ordem_servico_id: string;
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
}

export interface HistoricoStatus {
  id: string;
  ordem_servico_id: string;
  status_anterior: StatusOS | null;
  status_novo: StatusOS;
  observacao: string | null;
  responsavel: string;
  data_mudanca: string;
}

export interface Pagamento {
  id: string;
  ordem_servico_id: string;
  metodo: MetodoPagamento;
  status: StatusPagamento;
  id_gateway_sandbox: string | null;
  valor: number;
  data_pagamento: string;
}
