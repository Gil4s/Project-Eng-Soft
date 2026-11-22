import type { ChecklistAcessorios, HistoricoStatus } from "@costuraos/shared";

// Pré-condição do CSU11: só entram na fila de entrega OS prontas para retirada ou recusadas.
export type StatusEntrega = "pronta" | "recusada";

export interface OrdemParaEntrega {
  id: string;
  numero_os: string;
  status: StatusEntrega;
  cliente_nome: string;
  cliente_whatsapp: string | null;
  maquina: string;
  numero_serie: string | null;
  laudo_tecnico: string | null;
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
