import type { HistoricoStatus } from "@costuraos/shared";
import type {
  DecisaoCliente,
  ItemOrcamento,
  Orcamento,
  OrdemParaOrcamento,
  TotaisOrcamento,
} from "./orcamento.model";

export interface SalvarOrcamentoInput extends Orcamento {
  ordemId: string;
}

export interface RegistrarDecisaoInput {
  ordemId: string;
  decisao: DecisaoCliente;
}

// Tudo o que a tela de laudo e orçamento usa de fora. A tela depende só deste contrato.
// A implementação real usa o cálculo e as transições do Lucas (application/) e o Supabase;
// enquanto eles não existem, a tela usa a implementação em memória (orcamento.gateway.memoria.ts).
export interface OrcamentoGateway {
  // OS em Diagnóstico ou Aguardando Aprovação.
  listarOrdens(): Promise<OrdemParaOrcamento[]>;

  // Laudo, itens e desconto já gravados. OS sem orçamento devolve laudo vazio e nenhum item.
  obterOrcamento(ordemId: string): Promise<Orcamento>;

  // Regra do Lucas ("Cálculo do orçamento"): subtotal de cada item, somas, desconto e total.
  // É síncrona porque a tela recalcula a cada tecla.
  calcularTotais(itens: readonly ItemOrcamento[], desconto: number): TotaisOrcamento;

  // Grava laudo, itens e valores. Se a OS estava em Diagnóstico, ela vai para Aguardando
  // Aprovação e o histórico registra a mudança (CSU06, passo 4).
  salvarOrcamento(input: SalvarOrcamentoInput): Promise<void>;

  // Aprovado leva para Em Bancada (RN03); recusado leva para Recusada (CSU06, A1 e A2).
  registrarDecisao(input: RegistrarDecisaoInput): Promise<HistoricoStatus>;
}
