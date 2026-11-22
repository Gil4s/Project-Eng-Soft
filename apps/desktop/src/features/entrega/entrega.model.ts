import type {
  ChecklistAcessorios,
  HistoricoStatus,
  MetodoPagamento,
  Pagamento,
  TipoItem,
} from "@costuraos/shared";

// Pré-condição do CSU11: só entram na fila de entrega OS prontas para retirada ou recusadas.
export type StatusEntrega = "pronta" | "recusada";

export type MetodoPagamentoSandbox = Exclude<MetodoPagamento, "dinheiro">;

export const METODO_PAGAMENTO_LABEL: Record<MetodoPagamento, string> = {
  dinheiro: "Dinheiro no balcão",
  pix: "PIX (Sandbox Mercado Pago)",
  cartao_credito: "Cartão de crédito (Sandbox)",
  cartao_debito: "Cartão de débito (Sandbox)",
};

export interface ItemEntregaResumo {
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valor_unitario: number;
  subtotal: number;
}

export interface OrdemParaEntrega {
  id: string;
  numero_os: string;
  status: StatusEntrega;
  cliente_nome: string;
  cliente_cpf_cnpj: string | null;
  cliente_whatsapp: string | null;
  maquina: string;
  numero_serie: string | null;
  laudo_tecnico: string | null;
  itens_orcamento: readonly ItemEntregaResumo[];
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  valor_total: number;
  data_entrada: string;
  checklist: ChecklistAcessorios;
}

export interface ItemChecklistDevolucao {
  chave: string;
  rotulo: string;
  detalhe?: string;
}

export type ResultadoConferenciaDevolucao =
  | {
      proximoPasso: "pagamento_e_garantia";
      ordemId: string;
      numeroOs: string;
      conferidoDevolucaoEm: string;
    }
  | {
      proximoPasso: "entregue_sem_cobranca";
      ordemId: string;
      numeroOs: string;
      conferidoDevolucaoEm: string;
      historico: HistoricoStatus;
    };

export interface CobrancaSandboxPendente {
  pagamentoId: string;
  ordemId: string;
  numeroOs: string;
  metodo: MetodoPagamentoSandbox;
  valor: number;
  idGatewaySandbox: string;
  codigoPixCopiaCola: string | null;
  criadoEm: string;
}

// CSU10 / RF13 / RN06: garantia legal obrigatória de 90 dias (art. 26, II da Lei nº 8.078/1990 — CDC).
export const DIAS_GARANTIA_LEGAL = 90;
export const BASE_LEGAL_GARANTIA =
  "Garantia legal obrigatória de 90 (noventa) dias a contar da data de retirada, conforme art. 26, inciso II, da Lei nº 8.078/1990 (Código de Defesa do Consumidor). Cobre exclusivamente a mão de obra realizada e as peças substituídas discriminadas neste laudo técnico.";

export interface TermoGarantia {
  codigoTermo: string;
  ordemId: string;
  numeroOs: string;
  clienteNome: string;
  clienteCpfCnpj: string | null;
  clienteWhatsapp: string | null;
  maquina: string;
  numeroSerie: string | null;
  laudoTecnico: string | null;
  itensCobertos: readonly ItemEntregaResumo[];
  pagamento: Pagamento;
  dataRetirada: string;
  dataValidadeGarantia: string;
  diasGarantia: number;
  baseLegal: string;
}

export interface ResultadoQuitacaoEntrega {
  ordemId: string;
  numeroOs: string;
  pagamento: Pagamento;
  termoGarantia: TermoGarantia;
  historico: HistoricoStatus;
}

export interface MensagemWhatsAppGarantia {
  texto: string;
  url: string;
}

// Extrai em lista legível todos os acessórios marcados na entrada para conferência mútua na saída (RN01).
export function extrairItensChecklistEntrada(checklist: ChecklistAcessorios): ItemChecklistDevolucao[] {
  const itens: ItemChecklistDevolucao[] = [];

  if (checklist.pedal_eletrico) {
    itens.push({ chave: "pedal_eletrico", rotulo: "Pedal elétrico" });
  }
  if (checklist.cabo_forca) {
    itens.push({ chave: "cabo_forca", rotulo: "Cabo de força" });
  }
  if (checklist.caixa_bobina) {
    itens.push({ chave: "caixa_bobina", rotulo: "Caixa de bobina" });
  }
  if (checklist.quantidade_bobinas > 0) {
    const qtd = checklist.quantidade_bobinas;
    itens.push({
      chave: "quantidade_bobinas",
      rotulo: qtd === 1 ? "1 bobina" : `${qtd} bobinas`,
      detalhe: "Conferir a quantidade devolvida ao cliente.",
    });
  }
  if (checklist.calcador_instalado) {
    itens.push({ chave: "calcador_instalado", rotulo: "Calcador instalado na máquina" });
  }

  const calcadoresAdicionais = checklist.calcadores_adicionais?.trim();
  if (calcadoresAdicionais) {
    itens.push({
      chave: "calcadores_adicionais",
      rotulo: "Calcadores adicionais",
      detalhe: calcadoresAdicionais,
    });
  }

  const bastidores = checklist.bastidores_bordar?.trim();
  if (bastidores) {
    itens.push({
      chave: "bastidores_bordar",
      rotulo: "Bastidores de bordar",
      detalhe: bastidores,
    });
  }

  const outros = checklist.outros_itens?.trim();
  if (outros) {
    itens.push({
      chave: "outros_itens",
      rotulo: "Outros acessórios",
      detalhe: outros,
    });
  }

  return itens;
}

export function todosItensConferidos(
  itens: readonly ItemChecklistDevolucao[],
  chavesConferidas: ReadonlySet<string>,
): boolean {
  return itens.every((item) => chavesConferidas.has(item.chave));
}

// RN06: soma exatos 90 dias corridos à data de retirada/quitação.
export function calcularDataValidadeGarantia(dataRetiradaIso: string, dias = DIAS_GARANTIA_LEGAL): string {
  const base = new Date(dataRetiradaIso);
  if (Number.isNaN(base.getTime())) {
    return dataRetiradaIso;
  }
  const validade = new Date(base.getTime() + dias * 24 * 60 * 60 * 1000);
  return validade.toISOString();
}

// Gera payload EMV/BR Code ilustrativo para o QR Code PIX no ambiente Sandbox (RN08).
export function gerarPayloadPixSandbox(numeroOs: string, valor: number, idTransacao: string): string {
  const valorFormatado = valor.toFixed(2);
  const referencia =
    numeroOs
      .replace(/[^A-Z0-9]/gi, "")
      .toUpperCase()
      .slice(0, 20) || "COSTURAOS";
  const txid =
    idTransacao
      .replace(/[^A-Z0-9]/gi, "")
      .toUpperCase()
      .slice(0, 25) || "SANDBOX";
  return `00020126580014br.gov.bcb.pix0136sandbox-mercadopago@costuraos.demo520400005303986540${valorFormatado.length}${valorFormatado}5802BR5919COSTURAOS SANDBOX6007MOSSORO62${String(referencia.length + 8).padStart(2, "0")}05${String(referencia.length).padStart(2, "0")}${referencia}6304${txid.slice(-4)}`;
}

// Normaliza telefone/WhatsApp brasileiro para o formato aceito por https://wa.me/<numero>.
export function normalizarWhatsAppParaWaMe(telefone: string | null): string | null {
  if (!telefone) return null;
  const digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 10 || digitos.length === 11) {
    return `55${digitos}`;
  }
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
    return digitos;
  }
  return null;
}

export function montarTextoTermoGarantia(termo: TermoGarantia): string {
  const retirada = formatarData(termo.dataRetirada) ?? termo.dataRetirada;
  const validade = formatarData(termo.dataValidadeGarantia) ?? termo.dataValidadeGarantia;
  const linhasItens =
    termo.itensCobertos.length > 0
      ? termo.itensCobertos.map(
          (item) =>
            `- [${item.tipo === "servico" ? "Serviço" : "Peça"}] ${item.descricao} (${item.quantidade}x) — ${formatarMoeda(item.subtotal)}`,
        )
      : ["- Serviços e peças discriminados no laudo técnico."];

  return [
    `COMPROVANTE DE ENTREGA E TERMO DE GARANTIA — COSTURAOS`,
    `Termo: ${termo.codigoTermo} | OS: ${termo.numeroOs}`,
    ``,
    `Cliente: ${termo.clienteNome}${termo.clienteCpfCnpj ? ` (${termo.clienteCpfCnpj})` : ""}`,
    `Máquina: ${termo.maquina}${termo.numeroSerie ? ` (Série: ${termo.numeroSerie})` : ""}`,
    `Data de retirada: ${retirada}`,
    `Garantia válida até: ${validade} (${termo.diasGarantia} dias)`,
    ``,
    `Pagamento: ${formatarMoeda(termo.pagamento.valor)} · ${METODO_PAGAMENTO_LABEL[termo.pagamento.metodo]}`,
    ...(termo.pagamento.id_gateway_sandbox ? [`ID Sandbox: ${termo.pagamento.id_gateway_sandbox}`] : []),
    ``,
    `Itens cobertos pela garantia:`,
    ...linhasItens,
    ...(termo.laudoTecnico ? [``, `Laudo técnico: ${termo.laudoTecnico}`] : []),
    ``,
    termo.baseLegal,
  ].join("\n");
}

export function montarLinkWhatsAppGarantia(termo: TermoGarantia): MensagemWhatsAppGarantia | null {
  const numero = normalizarWhatsAppParaWaMe(termo.clienteWhatsapp);
  if (!numero) return null;

  const texto = montarTextoTermoGarantia(termo);
  return {
    texto,
    url: `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`,
  };
}

const formatoReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarMoeda(valor: number): string {
  // Substitui espaço não separável por espaço comum para leitores de tela e testes.
  return formatoReais.format(valor).replace(/\u00a0/g, " ");
}

export function formatarDataHora(iso: string | null): string | null {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

export function formatarData(iso: string | null): string | null {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}
