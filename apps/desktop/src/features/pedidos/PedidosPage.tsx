import { useState } from "react";
import { Copy } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { ValorPedido } from "@/components/ValorPedido";
import { Button } from "@/components/ui/button";
import { useMoverOrdem } from "@/features/bancada/useBancada";
import { EntregaPage } from "@/features/entrega/EntregaPage";
import { formatarData } from "@/features/entrega/entrega.model";
import { EditorOrcamento } from "@/features/orcamento/OrcamentoPage";
import { CalendarioPedido, MiniCalendarioPedido } from "./CalendarioPedido";
import { dataDoPedido } from "./dataPedido";
import { FinanceiroPedido } from "./FinanceiroPedido";
import { HistoricoPedido, Paginacao } from "./HistoricoPedido";
import { usePedido, usePedidos, type Pedido, type ResumoPedido } from "./usePedidos";

function DetalhePedido({
  pedido,
  retirada,
  historico,
}: {
  pedido: Pedido;
  retirada: boolean;
  historico: boolean;
}) {
  const mover = useMoverOrdem();
  const { dia, nomeMes, diaSemana } = dataDoPedido(pedido.data_entrada);

  return (
    <section
      className="min-w-0 space-y-2 md:min-h-0 md:overflow-y-auto md:pr-1 print:overflow-visible print:pr-0"
      aria-label="Detalhes do pedido"
    >
      <div className="space-y-3 rounded-2xl border bg-card p-3 sm:p-4 print:hidden">
        <div className="grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:items-center xl:gap-5">
          <CalendarioPedido entrada={pedido.data_entrada} />
          <div className="min-w-0 space-y-2">
            <time
              dateTime={pedido.data_entrada}
              className="block text-sm font-medium capitalize text-muted-foreground"
            >
              {diaSemana}, {dia} de {nomeMes}
            </time>
            <div>
              <h2 className="break-words text-xl leading-tight font-bold text-navy sm:text-2xl">
                {pedido.servico}
              </h2>
              {pedido.classificacao_tempo && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {pedido.classificacao_tempo === "rapido_40min" ? "Serviço rápido" : "Serviço complexo"}
                </p>
              )}
            </div>
            <ValorPedido
              status={pedido.status}
              total={pedido.valor_total}
              recebido={pedido.recebido}
              className="[&>strong]:text-2xl"
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="min-w-0 break-words font-semibold text-ink">{pedido.cliente_nome}</p>
              <StatusOSBadge status={pedido.status} />
            </div>
          </div>
        </div>
        <div className="space-y-2 border-t pt-2.5 text-sm">
          <p className="flex flex-wrap gap-x-3 gap-y-1 break-words text-muted-foreground">
            <span>{pedido.maquina}</span>
            {pedido.previsao_entrega && <span>Previsão: {formatarData(pedido.previsao_entrega)}</span>}
          </p>
          {pedido.defeito_relatado && (
            <div className="min-w-0">
              <p className="mb-1 text-xs font-semibold text-navy">Descrição</p>
              <div
                role="region"
                aria-label="Descrição do pedido"
                tabIndex={0}
                className="max-h-20 overflow-y-auto overscroll-contain rounded-md bg-muted/50 px-2.5 py-1.5 whitespace-pre-wrap [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-ring"
              >
                {pedido.defeito_relatado}
              </div>
            </div>
          )}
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
              to={`/pedidos?os=${encodeURIComponent(pedido.id)}&retirada=1`}
            >
              Registrar entrega
            </Link>
          )}
        </div>
      </div>
      {(pedido.status === "diagnostico" || pedido.status === "aguardando_aprovacao") && (
        <EditorOrcamento
          mostrarEnvio={false}
          ordem={{ ...pedido, status: pedido.status, cliente_whatsapp: null }}
          onConcluido={(texto) => toast.success(texto)}
        />
      )}
      {retirada && <EntregaPage ordemId={pedido.id} />}
      <details className="rounded-xl border bg-card print:hidden">
        <summary className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold text-navy focus-visible:outline-ring">
          Itens do orçamento e pagamentos
        </summary>
        <div className="max-h-44 overflow-y-auto overscroll-contain px-3 pt-1 pb-3">
          <FinanceiroPedido pedido={pedido} />
        </div>
      </details>
      <details open={historico || undefined} className="rounded-xl border bg-card print:hidden">
        <summary className="cursor-pointer rounded-xl px-3 py-2.5 text-sm font-semibold text-navy focus-visible:outline-ring">
          Movimentações
        </summary>
        <div className="max-h-36 overflow-y-auto overscroll-contain px-3 pb-1">
          <HistoricoPedido ordemId={pedido.id} />
        </div>
      </details>
    </section>
  );
}

function CartaoPedido({ pedido, ativo }: { pedido: ResumoPedido; ativo: boolean }) {
  async function copiarOrdem() {
    try {
      await navigator.clipboard.writeText(pedido.numero_os);
      toast.success(`${pedido.numero_os} copiada para a área de transferência.`);
    } catch {
      toast.error("Não foi possível copiar a ordem de serviço.");
    }
  }

  return (
    <li
      data-ativo={ativo || undefined}
      className="relative rounded-xl border border-border bg-card hover:border-navy/30 data-ativo:border-navy/30 data-ativo:bg-secondary"
    >
      <Link
        to={`?os=${encodeURIComponent(pedido.id)}`}
        aria-current={ativo ? "true" : undefined}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3 py-3 focus-visible:outline-2 focus-visible:outline-navy"
      >
        <span className="min-w-0 space-y-1 pt-6">
          <strong className="block break-words text-sm text-navy">{pedido.servico}</strong>
          <span className="block break-words text-xs text-muted-foreground">{pedido.cliente_nome}</span>
          <span className="flex flex-wrap items-center gap-2">
            <ValorPedido status={pedido.status} total={pedido.valor_total} recebido={pedido.recebido} />
            <StatusOSBadge status={pedido.status} />
          </span>
        </span>
        <MiniCalendarioPedido entrada={pedido.data_entrada} />
      </Link>
      <button
        type="button"
        onClick={() => void copiarOrdem()}
        aria-label={`Copiar ${pedido.numero_os}`}
        className="absolute top-1.5 left-2 flex min-h-7 cursor-pointer items-center gap-1.5 rounded-md px-1.5 font-mono text-xs font-semibold text-navy hover:bg-navy/8 focus-visible:outline-2 focus-visible:outline-navy"
      >
        {pedido.numero_os}
        <Copy size={13} aria-hidden="true" />
      </button>
    </li>
  );
}

export function PainelPedidos({ historico = false }: { historico?: boolean }) {
  const [pagina, setPagina] = useState(0);
  const [apenasFinalizados, setApenasFinalizados] = useState(historico);
  const [params, setParams] = useSearchParams();
  const lista = usePedidos(pagina, apenasFinalizados);
  const selecionado = params.get("os") ?? lista.data?.pedidos[0]?.id ?? null;
  const detalhe = usePedido(selecionado);

  return (
    <div className="grid gap-4 md:min-h-0 md:flex-1 md:grid-cols-[minmax(16rem,0.72fr)_minmax(0,1.6fr)] print:block">
      <section
        className="flex min-h-0 min-w-0 flex-col rounded-2xl border bg-card p-3 sm:p-4 print:hidden"
        aria-label={historico ? "Histórico de serviços" : "Pedidos cadastrados"}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-navy">
            {historico ? "Pedidos no histórico" : "Todos os pedidos"}
          </h2>
          {historico && (
            <select
              aria-label="Filtrar histórico"
              className="h-9 rounded-lg border border-border bg-card px-2 text-sm text-navy focus-visible:outline-ring"
              value={apenasFinalizados ? "finalizados" : "todos"}
              onChange={(evento) => {
                setApenasFinalizados(evento.target.value === "finalizados");
                setPagina(0);
                setParams({}, { replace: true });
              }}
            >
              <option value="finalizados">Finalizados</option>
              <option value="todos">Todos os pedidos</option>
            </select>
          )}
        </div>
        {lista.isPending && <p role="status">Carregando pedidos…</p>}
        {lista.isError && (
          <p role="alert">
            Não foi possível carregar os pedidos.{" "}
            <Button variant="outline" onClick={() => void lista.refetch()}>
              Tentar novamente
            </Button>
          </p>
        )}
        {lista.data && !lista.data.pedidos.length && (
          <p className="text-sm text-muted-foreground">
            {apenasFinalizados ? "Nenhum pedido finalizado." : "Nenhum pedido cadastrado."}
          </p>
        )}
        <ul className="max-h-[38dvh] min-h-0 space-y-2 overflow-y-auto overscroll-contain p-0.5 md:max-h-none md:flex-1">
          {lista.data?.pedidos.map((pedido) => (
            <CartaoPedido key={pedido.id} pedido={pedido} ativo={selecionado === pedido.id} />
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
          <DetalhePedido
            key={selecionado}
            pedido={detalhe.data}
            retirada={params.get("retirada") === "1"}
            historico={historico}
          />
        ) : (
          <p>Pedido não encontrado.</p>
        ))}
    </div>
  );
}

export function PedidosPage() {
  return <PainelPedidos />;
}
