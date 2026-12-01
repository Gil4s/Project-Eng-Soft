import { useState } from "react";
import { Link } from "react-router";
import { STATUS_OS_LABEL } from "@costuraos/shared";
import { Button } from "@/components/ui/button";
import { useMovimentos } from "./usePedidos";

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

export function HistoricoPage({ ordemId }: { ordemId?: string } = {}) {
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
      <h2 className="mb-3 font-semibold text-navy">
        {ordemId ? "Histórico do pedido" : "Movimentações da oficina"}
      </h2>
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
            {!ordemId && (
              <Link
                className="text-navy underline"
                to={"/pedidos?os=" + encodeURIComponent(movimento.ordem_servico_id)}
              >
                {movimento.ordens_servico?.numero_os ?? "Ver pedido"}
              </Link>
            )}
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
