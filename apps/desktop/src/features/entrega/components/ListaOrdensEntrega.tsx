import { CheckCircle2, PackageCheck, Wrench } from "lucide-react";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatarMoeda, type OrdemParaEntrega, type StatusEntrega } from "../entrega.model";

export type FiltroEntrega = "todas" | StatusEntrega;

export interface ListaOrdensEntregaProps {
  ordens: readonly OrdemParaEntrega[];
  filtro: FiltroEntrega;
  onMudarFiltro: (filtro: FiltroEntrega) => void;
  ordemSelecionadaId: string | null;
  onSelecionar: (ordemId: string) => void;
}

const OPCOES_FILTRO: readonly { valor: FiltroEntrega; rotulo: string }[] = [
  { valor: "todas", rotulo: "Todas" },
  { valor: "pronta", rotulo: "Prontas" },
  { valor: "recusada", rotulo: "Recusadas" },
];

export function ListaOrdensEntrega({
  ordens,
  filtro,
  onMudarFiltro,
  ordemSelecionadaId,
  onSelecionar,
}: ListaOrdensEntregaProps) {
  const totalProntas = ordens.filter((ordem) => ordem.status === "pronta").length;
  const totalRecusadas = ordens.filter((ordem) => ordem.status === "recusada").length;

  const ordensFiltradas = filtro === "todas" ? ordens : ordens.filter((ordem) => ordem.status === filtro);

  function contagemFiltro(valor: FiltroEntrega): number {
    if (valor === "pronta") return totalProntas;
    if (valor === "recusada") return totalRecusadas;
    return ordens.length;
  }

  return (
    <Card className="h-fit">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <PackageCheck className="size-4 text-navy" aria-hidden="true" />
            Fila de retirada
          </CardTitle>
          <Badge variant="secondary">{ordens.length}</Badge>
        </div>
        <CardDescription>Apenas OS prontas para retirada ou com orçamento recusado (CSU11).</CardDescription>

        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Filtrar fila de entrega">
          {OPCOES_FILTRO.map((opcao) => {
            const ativo = filtro === opcao.valor;
            return (
              <button
                key={opcao.valor}
                type="button"
                aria-pressed={ativo}
                onClick={() => onMudarFiltro(opcao.valor)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                  ativo
                    ? "border-navy bg-navy text-paper"
                    : "border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                <span>{opcao.rotulo}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.25 text-[11px] font-semibold",
                    ativo ? "bg-white/20 text-paper" : "bg-muted text-muted-foreground",
                  )}
                >
                  {contagemFiltro(opcao.valor)}
                </span>
              </button>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-2">
        {ordensFiltradas.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center text-sm text-muted-foreground">
            Nenhuma OS neste filtro no momento.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" aria-label="Ordens aguardando devolução">
            {ordensFiltradas.map((ordem) => {
              const selecionada = ordem.id === ordemSelecionadaId;
              const jaConferida = Boolean(ordem.checklist.conferido_devolucao_em);

              return (
                <li key={ordem.id}>
                  <button
                    type="button"
                    aria-current={selecionada ? "true" : undefined}
                    onClick={() => onSelecionar(ordem.id)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                      selecionada
                        ? "border-navy bg-navy/5 ring-1 ring-navy/20"
                        : "border-border bg-card hover:border-navy/35 hover:bg-muted/40",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-navy">{ordem.numero_os}</span>
                      <StatusOSBadge status={ordem.status} />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-ink">{ordem.cliente_nome}</span>
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
                        {ordem.maquina}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2 text-xs">
                      {ordem.status === "pronta" ? (
                        <span className="font-semibold text-ink">
                          Total: {formatarMoeda(ordem.valor_total)}
                        </span>
                      ) : (
                        <span className="font-medium text-red-700">Sem cobrança (recusada)</span>
                      )}

                      {jaConferida && (
                        <span className="inline-flex items-center gap-1 font-semibold text-green-text">
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          Conferida
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
