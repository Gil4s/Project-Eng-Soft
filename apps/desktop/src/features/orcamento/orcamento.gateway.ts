import type { HistoricoStatus } from "@costuraos/shared";
import type {
  DecisaoCliente,
  ItemOrcamento,
  MensagemWhatsApp,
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

  // Regra do Lucas ("Mensagem do WhatsApp com link wa.me", RF10): texto do orçamento salvo e link
  // https://wa.me/55<numero>?text=... Devolve null se o cliente não tem WhatsApp válido (CSU07, PRE-3).
  gerarMensagemWhatsApp(ordemId: string): Promise<MensagemWhatsApp | null>;

  // Anota no histórico que o orçamento foi enviado (CSU07, POS-1). O status não muda: o registro
  // repete o status atual em status_anterior e status_novo, com a observação do envio.
  registrarEnvioWhatsApp(ordemId: string): Promise<HistoricoStatus>;
}
