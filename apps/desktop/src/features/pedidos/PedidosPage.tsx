import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { ValorPedido } from "@/components/ValorPedido";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Button } from "@/components/ui/button";
import { useMoverOrdem } from "@/features/bancada/useBancada";
import { EntregaPage } from "@/features/entrega/EntregaPage";
import { formatarData } from "@/features/entrega/entrega.model";
import { EditorOrcamento } from "@/features/orcamento/OrcamentoPage";
import { HistoricoPedido, Paginacao } from "./HistoricoPage";
import { FinanceiroPedido } from "./FinanceiroPedido";
import { usePedido, usePedidos, type Pedido } from "./usePedidos";

function DetalhePedido({ pedido, retirada }: { pedido: Pedido; retirada: boolean }) {
  const mover = useMoverOrdem();
  return (
    <section className="min-w-0 space-y-4" aria-label="Detalhes do pedido">
      <div className="space-y-2 rounded-xl border bg-card p-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-navy">{pedido.numero_os}</h2>
          <StatusOSBadge status={pedido.status} />
        </div>
        <p className="font-semibold">{pedido.cliente_nome}</p>
        <p>
          {pedido.servico} · {pedido.maquina}
        </p>
        <p className="break-words text-muted-foreground">{pedido.defeito_relatado}</p>
        <dl className="mt-3 border-t pt-3 text-sm">
          <dt className="text-muted-foreground">Previsão de entrega</dt>
          <dd>{formatarData(pedido.previsao_entrega) ?? "A combinar"}</dd>
        </dl>
        {pedido.status === "recebida" && (
          <Button
            disabled={mover.isPending}
            onClick={() =>
              mover.mutate(
                { ordemId: pedido.id, novoStatus: "diagnostico" },
                { onError: (e) => toast.error(e.message) },
              )
            }
          >
            Preparar orçamento
          </Button>
        )}
        {!retirada && (pedido.status === "pronta" || pedido.status === "recusada") && (
          <Link
            className="inline-flex rounded-lg bg-navy px-4 py-2 font-semibold text-paper"
            to={"?os=" + encodeURIComponent(pedido.id) + "&retirada=1"}
          >
            Registrar entrega
          </Link>
        )}
      </div>
      {(pedido.status === "diagnostico" || pedido.status === "aguardando_aprovacao") && (
        <EditorOrcamento
          mostrarEnvio={false}
          ordem={{ ...pedido, status: pedido.status, cliente_whatsapp: null }}
          onConcluido={(texto) => toast.success(texto)}
        />
      )}
      {retirada && <EntregaPage ordemId={pedido.id} />}
      <div className="space-y-4 print:hidden">
        <FinanceiroPedido pedido={pedido} />
        <HistoricoPedido ordemId={pedido.id} />
      </div>
    </section>
  );
}

export function PedidosPage() {
  const [pagina, setPagina] = useState(0);
  const [params] = useSearchParams();
  const lista = usePedidos(pagina);
  const selecionado = params.get("os") ?? lista.data?.pedidos[0]?.id ?? null;
  const detalhe = usePedido(selecionado);
  return (
    <div className="grid items-start gap-4 print:block md:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.4fr)]">
      <section
        className="min-w-0 rounded-xl border bg-card p-4 print:hidden"
        aria-label="Pedidos cadastrados"
      >
        <h2 className="mb-3 text-base font-semibold text-navy">Todos os pedidos</h2>
        {lista.isPending && <p role="status">Carregando pedidos…</p>}
        {lista.isError && (
          <p role="alert">
            Não foi possível carregar os pedidos.{" "}
            <Button variant="outline" onClick={() => void lista.refetch()}>
              Tentar novamente
            </Button>
          </p>
        )}
        {lista.data && !lista.data.pedidos.length && <p>Nenhum pedido cadastrado.</p>}
        <ul className="max-h-[46dvh] space-y-1 overflow-y-auto md:max-h-[62dvh]">
          {lista.data?.pedidos.map((p) => (
            <li key={p.id}>
              <Link
                to={"?os=" + encodeURIComponent(p.id)}
                aria-current={selecionado === p.id ? "true" : undefined}
                className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-lg border border-transparent px-3 py-2 text-sm hover:bg-muted aria-current:border-navy/20 aria-current:bg-secondary"
              >
                <span className="min-w-0">
                  <span className="block font-mono text-xs text-navy">{p.numero_os}</span>
                  <strong className="block break-words">{p.servico}</strong>
                  <span className="block break-words text-muted-foreground">{p.cliente_nome}</span>
                  <StatusOSBadge status={p.status} />
                </span>
                <ValorPedido
                  status={p.status}
                  total={p.valor_total}
                  recebido={p.recebido}
                  className="text-right"
                />
              </Link>
            </li>
          ))}
        </ul>
        {lista.data && <Paginacao pagina={pagina} temMais={lista.data.temMais} selecionar={setPagina} />}
      </section>
      {selecionado &&
        (detalhe.isPending ? (
          <p role="status">Carregando pedido…</p>
        ) : detalhe.isError ? (
          <p role="alert">
            Falha ao carregar o pedido.{" "}
            <Button variant="outline" onClick={() => void detalhe.refetch()}>
              Tentar novamente
            </Button>
          </p>
        ) : detalhe.data ? (
          <DetalhePedido key={selecionado} pedido={detalhe.data} retirada={params.get("retirada") === "1"} />
        ) : (
          <p>Pedido não encontrado.</p>
        ))}
    </div>
  );
}
