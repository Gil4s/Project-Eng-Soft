// PROVISÓRIO: implementação em memória do BancadaGateway, para o painel funcionar antes do acesso ao
// banco e da regra de transições do Lucas (cards "Acesso ao banco" e "Transições de status e histórico").
// Quando eles entrarem, crie a implementação real e troque em bancada.context.ts. A tela não muda.
import {
  STATUS_OCUPA_BANCADA,
  STATUS_OS_LABEL,
  type HistoricoStatus,
  type StatusOS,
} from "@costuraos/shared";
import { TransicaoNaoPermitidaError, type BancadaGateway, type MoverOrdemInput } from "./bancada.gateway";
import type { CapacidadeBancada, OrdemNaBancada } from "./bancada.model";

// PROVISÓRIO: espelha o ciclo do CSU05 (Recebida → Em Diagnóstico → Aguardando Aprovação →
// Em Bancada → Pronta → Entregue, com Aguardando Peça e Recusada). A regra oficial é a do Lucas.
const TRANSICOES_PROVISORIAS: Record<StatusOS, readonly StatusOS[]> = {
  recebida: ["diagnostico"],
  diagnostico: ["aguardando_aprovacao"],
  aguardando_aprovacao: ["em_bancada", "recusada"],
  em_bancada: ["pronta", "aguardando_peca"],
  aguardando_peca: ["em_bancada"],
  pronta: ["entregue"],
  recusada: ["entregue"],
  entregue: [],
};

// Mesmos valores padrão de configuracao_oficina (migração 20261121200000).
const LIMITE_MAQUINAS_PADRAO = 8;
const CAPACIDADE_DIARIA_PADRAO_MIN = 480;

// lotacao_oficina() conta as máquinas que não foram entregues nem recusadas.
const STATUS_FORA_DA_LOTACAO: readonly StatusOS[] = ["entregue", "recusada"];

export interface OpcoesGatewayMemoria {
  ordens: readonly OrdemNaBancada[];
  limiteMaquinas?: number;
  capacidadeDiariaMin?: number;
  responsavel?: string;
  agora?: () => Date;
  latenciaMs?: number;
}

export interface BancadaGatewayMemoria extends BancadaGateway {
  // Só para testes e demonstração: o que foi gravado no histórico.
  historico(): readonly HistoricoStatus[];
}

export function criarBancadaGatewayMemoria({
  ordens: ordensIniciais,
  limiteMaquinas = LIMITE_MAQUINAS_PADRAO,
  capacidadeDiariaMin = CAPACIDADE_DIARIA_PADRAO_MIN,
  responsavel = "Balcão (demonstração)",
  agora = () => new Date(),
  latenciaMs = 0,
}: OpcoesGatewayMemoria): BancadaGatewayMemoria {
  const ordens = new Map(ordensIniciais.map((ordem) => [ordem.id, { ...ordem }]));
  const historico: HistoricoStatus[] = [];

  const esperar = () =>
    latenciaMs > 0 ? new Promise<void>((resolve) => setTimeout(resolve, latenciaMs)) : Promise.resolve();

  return {
    async listarOrdens() {
      await esperar();
      return [...ordens.values()].map((ordem) => ({ ...ordem }));
    },

    async obterCapacidade(): Promise<CapacidadeBancada> {
      await esperar();
      const lista = [...ordens.values()];
      const hoje = dataLocal(agora());

      const maquinasNaOficina = lista.filter(
        (ordem) => !STATUS_FORA_DA_LOTACAO.includes(ordem.status),
      ).length;
      const doDia = lista.filter(
        (ordem) =>
          (STATUS_OCUPA_BANCADA as readonly StatusOS[]).includes(ordem.status) &&
          ordem.previsao_entrega !== null &&
          dataLocal(new Date(ordem.previsao_entrega)) === hoje,
      );
      const minutosOcupados = doDia.reduce((total, ordem) => total + ordem.duracao_prevista_min, 0);

      return {
        lotacao: {
          maquinas_na_oficina: maquinasNaOficina,
          limite_maquinas: limiteMaquinas,
          acima_do_limite: maquinasNaOficina >= limiteMaquinas,
        },
        hoje: {
          dia: hoje,
          funciona: true,
          os_agendadas: doDia.length,
          minutos_ocupados: minutosOcupados,
          capacidade_min: capacidadeDiariaMin,
          minutos_livres: Math.max(capacidadeDiariaMin - minutosOcupados, 0),
          lotado: minutosOcupados >= capacidadeDiariaMin,
        },
      };
    },

    transicoesPermitidas(status) {
      return TRANSICOES_PROVISORIAS[status];
    },

    async moverOrdem({ ordemId, novoStatus, observacao }: MoverOrdemInput) {
      await esperar();
      const ordem = ordens.get(ordemId);
      if (!ordem) throw new Error("OS não encontrada. Atualize o painel e tente de novo.");

      if (!TRANSICOES_PROVISORIAS[ordem.status].includes(novoStatus)) {
        throw new TransicaoNaoPermitidaError(
          ordem.status,
          novoStatus,
          `A OS ${ordem.numero_os} não pode ir de ${STATUS_OS_LABEL[ordem.status]} para ${STATUS_OS_LABEL[novoStatus]}.`,
        );
      }

      const registro: HistoricoStatus = {
        id: crypto.randomUUID(),
        ordem_servico_id: ordem.id,
        status_anterior: ordem.status,
        status_novo: novoStatus,
        observacao: observacao?.trim() || null,
        responsavel,
        data_mudanca: agora().toISOString(),
      };

      ordem.status = novoStatus;
      historico.push(registro);
      return registro;
    },

    historico() {
      return [...historico];
    },
  };
}

// Data no fuso do computador do balcão, no formato AAAA-MM-DD da função ocupacao_bancada.
function dataLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}
