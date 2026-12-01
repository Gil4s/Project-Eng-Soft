// Valores idênticos aos CHECKs de supabase/migrations. Mudou no banco, muda aqui.

export const STATUS_OS = [
  "recebida",
  "diagnostico",
  "aguardando_aprovacao",
  "em_bancada",
  "aguardando_peca",
  "pronta",
  "entregue",
  "recusada",
] as const;
export type StatusOS = (typeof STATUS_OS)[number];

export const STATUS_OS_LABEL: Record<StatusOS, string> = {
  recebida: "Recebida",
  diagnostico: "Em Diagnóstico",
  aguardando_aprovacao: "Aguardando Aprovação",
  em_bancada: "Em Bancada",
  aguardando_peca: "Aguardando Peça",
  pronta: "Pronta",
  entregue: "Entregue",
  recusada: "Recusada",
};

// Status que ainda ocupam tempo de bancada: os mesmos da função ocupacao_bancada (RF08).
export const STATUS_OCUPA_BANCADA = [
  "recebida",
  "diagnostico",
  "aguardando_aprovacao",
  "em_bancada",
  "aguardando_peca",
] as const satisfies readonly StatusOS[];

// RN02: a triagem é obrigatória e vem do serviço escolhido no catálogo, que tem uma destas modalidades.
export const TIPO_TEMPO = ["rapido_40min", "complexo_4h"] as const;
export type TipoTempo = (typeof TIPO_TEMPO)[number];

export const TIPO_TEMPO_LABEL: Record<TipoTempo, string> = {
  rapido_40min: "Serviço rápido (~40 min)",
  complexo_4h: "Serviço complexo (~4 h)",
};

export const TIPO_MAQUINA = [
  "domestica_mecanica",
  "domestica_eletronica",
  "industrial_reta",
  "industrial_zigue_zague",
  "industrial_transporte_duplo_triplo",
  "overlock_interlock",
  "galoneira",
  "caseadeira",
  "botoneira",
  "travete",
  "ponto_invisivel",
  "bordadeira_computadorizada",
  "quilting",
  "outra",
] as const;
export type TipoMaquina = (typeof TIPO_MAQUINA)[number];

export const TIPO_MAQUINA_LABEL: Record<TipoMaquina, string> = {
  domestica_mecanica: "Doméstica mecânica",
  domestica_eletronica: "Doméstica eletrônica",
  industrial_reta: "Industrial reta",
  industrial_zigue_zague: "Industrial zigue-zague",
  industrial_transporte_duplo_triplo: "Industrial com transporte duplo ou triplo",
  overlock_interlock: "Overlock / Interlock",
  galoneira: "Galoneira",
  caseadeira: "Caseadeira",
  botoneira: "Botoneira",
  travete: "Travete",
  ponto_invisivel: "Máquina de ponto invisível",
  bordadeira_computadorizada: "Bordadeira computadorizada",
  quilting: "Máquina de quilting",
  outra: "Outra",
};

export const TIPO_ITEM = ["servico", "peca"] as const;
export type TipoItem = (typeof TIPO_ITEM)[number];

export const METODO_PAGAMENTO = ["pix", "cartao_credito", "cartao_debito", "dinheiro"] as const;
export type MetodoPagamento = (typeof METODO_PAGAMENTO)[number];

export const STATUS_PAGAMENTO = ["pendente", "aprovado", "recusado", "reembolsado"] as const;
export type StatusPagamento = (typeof STATUS_PAGAMENTO)[number];
