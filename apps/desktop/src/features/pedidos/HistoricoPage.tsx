import { useState } from "react";
import { Link } from "react-router";
import { STATUS_OS_LABEL } from "@costuraos/shared";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { ValorPedido } from "@/components/ValorPedido";
import { Button } from "@/components/ui/button";
import { formatarData } from "@/features/entrega/entrega.model";
import { useMovimentos, usePedidos } from "./usePedidos";

export function Paginacao({
  pagina,
  temMais,
  selecionar,
}: {
  pagina: number;
  temMais: boolean;
  selecionar: (pagina: number) => void;
}) {
  if (!pagina && !temMais) return null;
  return (
    <div className="flex items-center justify-between gap-3 pt-3 text-sm">
      <Button variant="outline" size="sm" disabled={pagina === 0} onClick={() => selecionar(pagina - 1)}>
        Anterior
      </Button>
      <span>Página {pagina + 1}</span>
      <Button variant="outline" size="sm" disabled={!temMais} onClick={() => selecionar(pagina + 1)}>
        Próxima
      </Button>
    </div>
  );
}

export function HistoricoPedido({ ordemId }: { ordemId: string }) {
  const [pagina, setPagina] = useState(0);
  const historico = useMovimentos(pagina, ordemId);
  if (historico.isPending) return <p role="status">Carregando histórico…</p>;
  if (historico.isError)
    return (
      <p role="alert">
        Não foi possível carregar o histórico.{" "}
        <Button variant="outline" onClick={() => void historico.refetch()}>
          Tentar novamente
        </Button>
      </p>
    );
  return (
    <section className="rounded-xl border bg-card p-4" aria-label="Movimentações">
      <h2 className="mb-3 font-semibold text-navy">Histórico do pedido</h2>
      {!historico.data.movimentos.length && (
        <p className="text-muted-foreground">Nenhuma movimentação registrada.</p>
      )}
      <ol className="divide-y">
        {historico.data.movimentos.map((movimento) => (
          <li key={movimento.id} className="py-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <strong>{STATUS_OS_LABEL[movimento.status_novo]}</strong>
              <time className="text-xs text-muted-foreground" dateTime={movimento.data_mudanca}>
                {new Date(movimento.data_mudanca).toLocaleString("pt-BR")}
              </time>
            </div>
            {movimento.observacao && (
              <p className="mt-1 break-words text-muted-foreground">{movimento.observacao}</p>
            )}
          </li>
        ))}
      </ol>
      <Paginacao pagina={pagina} temMais={historico.data.temMais} selecionar={setPagina} />
    </section>
  );
}

export function HistoricoPage() {
  const [pagina, setPagina] = useState(0);
  const lista = usePedidos(pagina);
  if (lista.isPending) return <p role="status">Carregando histórico…</p>;
  if (lista.isError) {
    return (
      <p role="alert">
        Não foi possível carregar o histórico.{" "}
        <Button variant="outline" onClick={() => void lista.refetch()}>
          Tentar novamente
        </Button>
      </p>
    );
  }

  return (
    <section className="rounded-xl border bg-card p-4" aria-label="Histórico de serviços">
      {!lista.data.pedidos.length && <p className="text-muted-foreground">Nenhum serviço registrado.</p>}
      <ul className="divide-y">
        {lista.data.pedidos.map((pedido) => (
          <li key={pedido.id}>
            <Link
              to={"/pedidos?os=" + encodeURIComponent(pedido.id)}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-lg px-3 py-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span className="min-w-0">
                <strong className="block break-words text-navy">{pedido.servico}</strong>
                <span className="block break-words text-sm">
                  {pedido.cliente_nome} · {pedido.maquina}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-mono">{pedido.numero_os}</span>
                  <time dateTime={pedido.data_entrada}>{formatarData(pedido.data_entrada)}</time>
                  <StatusOSBadge status={pedido.status} />
                </span>
              </span>
              <ValorPedido
                status={pedido.status}
                total={pedido.valor_total}
                recebido={pedido.recebido}
                className="text-right"
              />
            </Link>
          </li>
        ))}
      </ul>
      <Paginacao pagina={pagina} temMais={lista.data.temMais} selecionar={setPagina} />
    </section>
  );
}
