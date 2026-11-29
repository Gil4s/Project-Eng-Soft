import { ArrowRight, CalendarDays, ClipboardPlus, Clock } from "lucide-react";
import { Link } from "react-router";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { destinoOrdemNaAgenda, type DiaGradeAgenda } from "../agenda.model";

export interface AgendaDiaDialogProps {
  dia: DiaGradeAgenda | null;
  onOpenChange: (open: boolean) => void;
  onAbrirServicoNoDia: (diaIso: string) => void;
}

function formatarDataCompletaPtBr(diaIso: string): string {
  const partes = diaIso.split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return diaIso;
  const data = new Date(partes[0]!, partes[1]! - 1, partes[2]!, 12, 0, 0);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(data);
}

function formatarHoraPrevisao(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(d);
}

export function AgendaDiaDialog({ dia, onOpenChange, onAbrirServicoNoDia }: AgendaDiaDialogProps) {
  return (
    <Dialog open={dia !== null} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[84dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        {dia && (
          <>
            <DialogHeader className="shrink-0 border-b border-border bg-paper px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 pr-6">
                <DialogTitle className="flex items-center gap-2 text-base text-navy capitalize">
                  <CalendarDays className="size-4 shrink-0 text-navy" aria-hidden="true" />
                  {formatarDataCompletaPtBr(dia.diaIso)}
                </DialogTitle>
                {dia.eHoje && <Badge variant="secondary">Hoje</Badge>}
              </div>
              <DialogDescription className="mt-1">
                {!dia.funciona
                  ? "Oficina fechada neste dia."
                  : dia.lotado
                    ? `Bancada lotada · ${formatarMinutos(dia.minutosOcupados)} de ${formatarMinutos(dia.capacidadeMin)} (${dia.osAgendadas} ${dia.osAgendadas === 1 ? "pedido" : "pedidos"}).`
                    : `${dia.osAgendadas} ${dia.osAgendadas === 1 ? "pedido" : "pedidos"} · ${formatarMinutos(dia.minutosOcupados)} de ${formatarMinutos(dia.capacidadeMin)} ocupados.`}
              </DialogDescription>

              {dia.funciona && dia.capacidadeMin > 0 && (
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={
                      dia.nivelCalor === "critico"
                        ? "h-full rounded-full bg-red-600 transition-all"
                        : dia.nivelCalor === "alto"
                          ? "h-full rounded-full bg-red-400 transition-all"
                          : dia.nivelCalor === "medio"
                            ? "h-full rounded-full bg-orange-400 transition-all"
                            : "h-full rounded-full bg-navy transition-all"
                    }
                    style={{ width: `${dia.percentualOcupado}%` }}
                  />
                </div>
              )}
            </DialogHeader>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
              {dia.ordens.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-paper py-10 text-center">
                  <p className="text-sm font-medium text-navy">Nenhum serviço previsto para este dia.</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {dia.funciona
                      ? "Há espaço livre na bancada para agendar novas entradas."
                      : "Dia marcado sem expediente nas configurações da oficina."}
                  </p>
                </div>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {dia.ordens.map((ordem) => {
                    const hora = formatarHoraPrevisao(ordem.previsao_entrega);
                    return (
                      <li key={ordem.id}>
                        <Link
                          to={destinoOrdemNaAgenda(ordem)}
                          onClick={() => onOpenChange(false)}
                          className="group flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3.5 text-sm transition-colors hover:border-navy/40 hover:bg-paper focus-visible:outline-2 focus-visible:outline-navy"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-navy">{ordem.numero_os}</span>
                            <div className="flex items-center gap-1.5">
                              {hora && (
                                <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-semibold text-navy">
                                  {hora}
                                </span>
                              )}
                              <StatusOSBadge status={ordem.status} />
                            </div>
                          </div>

                          <div className="flex items-baseline justify-between gap-2">
                            <p className="truncate font-semibold text-ink">{ordem.cliente_nome}</p>
                            <ArrowRight
                              className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                              aria-hidden="true"
                            />
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                            <span className="truncate">
                              {ordem.maquina} · {ordem.servico_nome}
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-ink">
                              <Clock className="size-3 text-navy/70" aria-hidden="true" />
                              {formatarMinutos(ordem.duracao_prevista_min)}
                            </span>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <DialogFooter className="mx-0 mb-0 shrink-0 rounded-none border-t border-border bg-paper px-6 py-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
              <Button
                type="button"
                onClick={() => {
                  const alvo = dia.diaIso;
                  onOpenChange(false);
                  onAbrirServicoNoDia(alvo);
                }}
                className="gap-1.5 bg-navy text-paper hover:bg-navy/90"
              >
                <ClipboardPlus className="size-4 text-green" aria-hidden="true" />
                Abrir Serviço para este dia
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
