import type { StatusPagamento } from "@costuraos/shared";
import { ValorPedido } from "@/components/ValorPedido";
import { formatarData, formatarMoeda, METODO_PAGAMENTO_LABEL } from "@/features/entrega/entrega.model";
import type { Pedido } from "./usePedidos";

const SITUACAO_PAGAMENTO: Record<StatusPagamento, string> = {
  aprovado: "Aprovado",
  pendente: "Pendente",
  recusado: "Recusado",
  reembolsado: "Reembolsado",
};

export function FinanceiroPedido({ pedido }: { pedido: Pedido }) {
  return (
    <section className="space-y-4 rounded-xl border bg-card p-4" aria-label="Financeiro do pedido">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-semibold text-navy">Financeiro</h3>
        <ValorPedido status={pedido.status} total={pedido.valor_total} className="text-right" />
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3 text-sm sm:grid-cols-4">
        {(
          [
            ["Serviços", pedido.servicos],
            ["Peças", pedido.pecas],
            ["Desconto", pedido.desconto],
            ["Recebido", pedido.recebido ?? 0],
          ] as const
        ).map(([rotulo, valor]) => (
          <div key={rotulo}>
            <dt className="text-xs text-muted-foreground">{rotulo}</dt>
            <dd className="font-semibold tabular-nums">{formatarMoeda(valor)}</dd>
          </div>
        ))}
      </dl>
      {pedido.itens.length > 0 && (
        <ul className="divide-y" aria-label="Itens do orçamento">
          {pedido.itens.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 break-words">
                {item.descricao}
                {item.quantidade > 1 && <span className="text-muted-foreground"> ×{item.quantidade}</span>}
              </span>
              <strong className="shrink-0 tabular-nums">{formatarMoeda(item.subtotal)}</strong>
            </li>
          ))}
        </ul>
      )}
      {pedido.pagamentos.length > 0 ? (
        <ul className="divide-y border-t" aria-label="Pagamentos">
          {pedido.pagamentos.map((pagamento) => (
            <li key={pagamento.id} className="flex flex-wrap justify-between gap-1 py-2 text-sm">
              <span>
                {METODO_PAGAMENTO_LABEL[pagamento.metodo]} · {SITUACAO_PAGAMENTO[pagamento.status]}
                {pagamento.data_pagamento && ` · ${formatarData(pagamento.data_pagamento)}`}
              </span>
              <strong className="tabular-nums">{formatarMoeda(pagamento.valor)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Sem pagamento registrado.</p>
      )}
    </section>
  );
}
