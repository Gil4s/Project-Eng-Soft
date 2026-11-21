// PROVISÓRIO: implementação em memória do OrcamentoGateway, para a tela funcionar antes do cálculo,
// das transições e do acesso ao banco do Lucas. Quando eles entrarem, crie a implementação real e
// troque em orcamento.context.ts. A tela não muda.
import type { HistoricoStatus, StatusOS } from "@costuraos/shared";
import type { OrcamentoGateway, RegistrarDecisaoInput, SalvarOrcamentoInput } from "./orcamento.gateway";
import {
  arredondarCentavos,
  type ItemOrcamento,
  type Orcamento,
  type OrdemParaOrcamento,
  type TotaisOrcamento,
} from "./orcamento.model";

export interface OrdemMemoria extends OrdemParaOrcamento {
  orcamento?: Orcamento;
}

export interface OpcoesGatewayMemoria {
  ordens: readonly OrdemMemoria[];
  responsavel?: string;
  agora?: () => Date;
  latenciaMs?: number;
}

export interface OrcamentoGatewayMemoria extends OrcamentoGateway {
  // Só para testes e demonstração.
  historico(): readonly HistoricoStatus[];
  statusAtual(ordemId: string): StatusOS | undefined;
}

// PROVISÓRIO: cálculo até a regra do Lucas entrar. Arredonda cada subtotal para centavos,
// como a coluna NUMERIC(10,2) de itens_servico_peca.
export function calcularTotaisProvisorio(itens: readonly ItemOrcamento[], desconto: number): TotaisOrcamento {
  const subtotais = itens.map((item) => arredondarCentavos(item.quantidade * item.valor_unitario));
  const somar = (tipo: ItemOrcamento["tipo"]) =>
    arredondarCentavos(
      itens.reduce((total, item, i) => (item.tipo === tipo ? total + subtotais[i]! : total), 0),
    );

  const valorServicos = somar("servico");
  const valorPecas = somar("peca");
  const valorDesconto = arredondarCentavos(desconto);

  return {
    subtotais,
    valor_servicos: valorServicos,
    valor_pecas: valorPecas,
    valor_desconto: valorDesconto,
    valor_total: arredondarCentavos(valorServicos + valorPecas - valorDesconto),
  };
}

export function criarOrcamentoGatewayMemoria({
  ordens: ordensIniciais,
  responsavel = "Balcão (demonstração)",
  agora = () => new Date(),
  latenciaMs = 0,
}: OpcoesGatewayMemoria): OrcamentoGatewayMemoria {
  // Guarda também as OS que já saíram desta tela, para o histórico e os testes.
  const ordens = new Map<string, { ordem: OrdemMemoria; status: StatusOS }>(
    ordensIniciais.map((ordem) => [ordem.id, { ordem: structuredClone(ordem), status: ordem.status }]),
  );
  const historico: HistoricoStatus[] = [];

  const esperar = () =>
    latenciaMs > 0 ? new Promise<void>((resolve) => setTimeout(resolve, latenciaMs)) : Promise.resolve();

  function buscar(ordemId: string) {
    const registro = ordens.get(ordemId);
    if (!registro) throw new Error("OS não encontrada. Atualize a lista e tente de novo.");
    return registro;
  }

  function mudarStatus(
    registro: { ordem: OrdemMemoria; status: StatusOS },
    novo: StatusOS,
    observacao: string,
  ) {
    const mudanca: HistoricoStatus = {
      id: crypto.randomUUID(),
      ordem_servico_id: registro.ordem.id,
      status_anterior: registro.status,
      status_novo: novo,
      observacao,
      responsavel,
      data_mudanca: agora().toISOString(),
    };
    registro.status = novo;
    historico.push(mudanca);
    return mudanca;
  }

  return {
    async listarOrdens() {
      await esperar();
      return [...ordens.values()]
        .filter(({ status }) => status === "diagnostico" || status === "aguardando_aprovacao")
        .map(({ ordem, status }) => ({
          id: ordem.id,
          numero_os: ordem.numero_os,
          status: status as OrdemParaOrcamento["status"],
          cliente_nome: ordem.cliente_nome,
          maquina: ordem.maquina,
          defeito_relatado: ordem.defeito_relatado,
        }));
    },

    async obterOrcamento(ordemId) {
      await esperar();
      const { ordem } = buscar(ordemId);
      return structuredClone(ordem.orcamento ?? { laudo_tecnico: "", itens: [], valor_desconto: 0 });
    },

    calcularTotais: calcularTotaisProvisorio,

    async salvarOrcamento({ ordemId, laudo_tecnico, itens, valor_desconto }: SalvarOrcamentoInput) {
      await esperar();
      const registro = buscar(ordemId);

      if (registro.status !== "diagnostico" && registro.status !== "aguardando_aprovacao") {
        throw new Error(
          `A ${registro.ordem.numero_os} não está mais em diagnóstico nem aguardando aprovação.`,
        );
      }
      if (!laudo_tecnico.trim()) throw new Error("Escreva o laudo antes de salvar.");

      const totais = calcularTotaisProvisorio(itens, valor_desconto);
      if (totais.valor_total < 0) throw new Error("O desconto não pode ser maior que o valor do orçamento.");

      registro.ordem.orcamento = structuredClone({
        laudo_tecnico: laudo_tecnico.trim(),
        itens,
        valor_desconto,
      });

      if (registro.status === "diagnostico") {
        mudarStatus(registro, "aguardando_aprovacao", "Laudo e orçamento registrados.");
      }
    },

    async registrarDecisao({ ordemId, decisao }: RegistrarDecisaoInput) {
      await esperar();
      const registro = buscar(ordemId);

      if (registro.status !== "aguardando_aprovacao") {
        throw new Error(`A ${registro.ordem.numero_os} não está aguardando a decisão do cliente.`);
      }

      return decisao === "aprovado"
        ? mudarStatus(registro, "em_bancada", "Orçamento aprovado pelo cliente.")
        : mudarStatus(registro, "recusada", "Orçamento recusado pelo cliente.");
    },

    historico() {
      return [...historico];
    },

    statusAtual(ordemId) {
      return ordens.get(ordemId)?.status;
    },
  };
}
