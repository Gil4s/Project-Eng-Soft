import { STATUS_OS, STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import { ClipboardPlus, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { agruparPorStatus, estaAtrasada, type OrdemNaBancada } from "./bancada.model";
import { useBancadaGateway } from "./bancada.context";
import { AvisoCapacidade } from "./components/AvisoCapacidade";
import { BancadaColuna } from "./components/BancadaColuna";
import { useCapacidadeDaBancada, useMoverOrdem, useOrdensDaBancada } from "./useBancada";

type FiltroRapido = "todas" | "rapido_40min" | "complexo_4h" | "atrasadas";

// CSU05 — Gerenciar fila de bancada: uma coluna por status, mover só para o próximo status
// permitido (RN03, RN04) e aviso de lotação (RN05).
export function BancadaPage() {
  const gateway = useBancadaGateway();
  const ordensQuery = useOrdensDaBancada();
  const capacidadeQuery = useCapacidadeDaBancada();
  const moverOrdem = useMoverOrdem();
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroRapido>("todas");

  // "Agora" de quando os dados chegaram: o atraso é calculado sobre a mesma foto do painel.
  const agora = useMemo(() => new Date(ordensQuery.dataUpdatedAt || Date.now()), [ordensQuery.dataUpdatedAt]);

  const ordensFiltradas = useMemo(() => {
    const todas = ordensQuery.data ?? [];
    const termo = busca.trim().toLowerCase();

    return todas.filter((ordem) => {
      if (filtro === "rapido_40min" && ordem.classificacao_tempo !== "rapido_40min") return false;
      if (filtro === "complexo_4h" && ordem.classificacao_tempo !== "complexo_4h") return false;
      if (filtro === "atrasadas" && !estaAtrasada(ordem, agora)) return false;

      if (!termo) return true;
      return [ordem.numero_os, ordem.cliente_nome, ordem.maquina].some((campo) =>
        campo.toLowerCase().includes(termo),
      );
    });
  }, [ordensQuery.data, busca, filtro, agora]);

  const colunas = useMemo(() => agruparPorStatus(ordensFiltradas), [ordensFiltradas]);

  function handleMover(ordem: OrdemNaBancada, novoStatus: StatusOS) {
    setMensagem(null);
    moverOrdem.mutate(
      { ordemId: ordem.id, novoStatus },
      {
        onSuccess: () => {
          const texto = `${ordem.numero_os} movida para ${STATUS_OS_LABEL[novoStatus]}.`;
          setMensagem(texto);
          toast.success(texto);
        },
        onError: (erro) => {
          toast.error(erro instanceof Error ? erro.message : "Não foi possível mover a OS.");
        },
      },
    );
  }

  return (
    <section className="flex flex-col gap-5" aria-label="Bancada">
      {capacidadeQuery.data && <AvisoCapacidade capacidade={capacidadeQuery.data} />}

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar por OS, cliente ou máquina…"
            aria-label="Filtrar ordens na bancada"
            className="pl-9"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filtros rápidos da bancada"
        >
          {(
            [
              ["todas", "Todas"],
              ["rapido_40min", "Rápido"],
              ["complexo_4h", "Complexo"],
              ["atrasadas", "Atrasadas"],
            ] as const
          ).map(([chave, rotulo]) => (
            <Button
              key={chave}
              type="button"
              size="sm"
              variant={filtro === chave ? "default" : "outline"}
              onClick={() => setFiltro(chave)}
            >
              {rotulo}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={ordensQuery.isFetching}
            onClick={() => {
              void ordensQuery.refetch();
              void capacidadeQuery.refetch();
            }}
          >
            <RefreshCw
              aria-hidden="true"
              className={`size-3.5 ${ordensQuery.isFetching ? "animate-spin" : ""}`}
            />
            Atualizar
          </Button>
          <Link
            to="/ordens"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-[min(var(--radius-md),12px)] bg-navy px-3 text-[0.8rem] font-medium text-paper transition-colors hover:bg-navy/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ClipboardPlus className="size-3.5" aria-hidden="true" />
            Abrir OS
          </Link>
        </div>
      </div>

      <div aria-live="polite" className="sr-only">
        {mensagem}
      </div>
      {moverOrdem.isError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
          Não foi possível mover a OS. {moverOrdem.error.message}
        </p>
      )}

      {ordensQuery.isPending ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <LoaderCircle
            className="size-5 animate-spin text-navy motion-reduce:animate-none"
            aria-hidden="true"
          />
          Carregando as OS da bancada…
        </p>
      ) : ordensQuery.isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm"
        >
          <p className="text-red-800">Não foi possível carregar as OS. {ordensQuery.error.message}</p>
          <Button type="button" size="sm" onClick={() => void ordensQuery.refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : ordensQuery.data.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm font-medium text-navy">
            Nenhuma OS na bancada. As OS abertas no balcão aparecem aqui.
          </p>
          <Link
            to="/ordens"
            className="mt-1 inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-navy px-3 text-xs font-medium text-paper hover:bg-navy/90"
          >
            <ClipboardPlus className="size-3.5" aria-hidden="true" />
            Abrir primeira OS
          </Link>
        </div>
      ) : (
        <div className="-mx-1 flex gap-3.5 overflow-x-auto px-1 pb-4">
          {STATUS_OS.map((status) => (
            <BancadaColuna
              key={status}
              status={status}
              ordens={colunas[status]}
              agora={agora}
              ordemMovendoId={moverOrdem.isPending ? moverOrdem.variables.ordemId : null}
              transicoesPermitidas={(atual) => gateway.transicoesPermitidas(atual)}
              onMover={handleMover}
            />
          ))}
        </div>
      )}
    </section>
  );
}
