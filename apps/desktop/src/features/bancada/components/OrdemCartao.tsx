import { TIPO_TEMPO_LABEL, type StatusOS } from "@costuraos/shared";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  FileText,
  PackageCheck,
  PauseCircle,
  Play,
  Check,
} from "lucide-react";
import { Link } from "react-router";
import { cn } from "../../../lib/utils";
import {
  SUBETAPA_ENTRADA_LABEL,
  estaAtrasada,
  formatarMinutos,
  precisaIniciarDiagnosticoParaOrcamento,
  type OrdemNaBancada,
} from "../bancada.model";

interface OrdemCartaoProps {
  ordem: OrdemNaBancada;
  proximosStatus: readonly StatusOS[];
  agora: Date;
  movendo: boolean;
  desabilitado: boolean;
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
  onAbrirOrcamento: (ordem: OrdemNaBancada) => void;
}

function formatarPrevisaoCurta(iso: string | null): string {
  if (!iso) return "Sem previsão";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "Sem previsão";
  return format(data, "dd/MM 'às' HH'h'", { locale: ptBR });
}

const SUBETAPA_ESTILO: Partial<Record<StatusOS, string>> = {
  recebida: "bg-slate-100 text-slate-700 border-slate-200",
  diagnostico: "bg-sky-50 text-sky-800 border-sky-200",
  aguardando_aprovacao: "bg-amber-50 text-amber-900 border-amber-200",
};

export function OrdemCartao({
  ordem,
  proximosStatus,
  agora,
  movendo,
  desabilitado,
  onMover,
  onAbrirOrcamento,
}: OrdemCartaoProps) {
  const atrasada = estaAtrasada(ordem, agora);
  const subetapa = SUBETAPA_ENTRADA_LABEL[ordem.status];
  const tituloId = `ordem-${ordem.id}-titulo`;
  const podeIrBancada = proximosStatus.includes("em_bancada");
  const podeIrPronta = proximosStatus.includes("pronta");
  const podeIrPeca = proximosStatus.includes("aguardando_peca");
  const podeRecusar = proximosStatus.includes("recusada");
  const vaiParaEntrega = ordem.status === "pronta" || ordem.status === "recusada";

  return (
    <article
      aria-labelledby={tituloId}
      aria-busy={movendo}
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-l-[3px] bg-card p-3 shadow-2xs transition-[border-color,box-shadow,opacity] duration-150 hover:shadow-sm",
        atrasada
          ? "border-red-300 border-l-red-500 bg-red-50/35"
          : ordem.status === "pronta"
            ? "border-border border-l-emerald-500 hover:border-emerald-300"
            : ordem.status === "aguardando_peca"
              ? "border-border border-l-orange-500 hover:border-orange-300"
              : ordem.classificacao_tempo === "rapido_40min"
                ? "border-border border-l-green-text hover:border-navy/35"
                : "border-border border-l-navy hover:border-navy/40",
        movendo && "opacity-60",
      )}
    >
      <header className="flex items-center justify-between gap-1.5">
        <h3 id={tituloId} className="font-mono text-xs font-bold tracking-tight text-navy tabular-nums">
          {ordem.numero_os}
        </h3>
        <div className="flex shrink-0 items-center gap-1">
          {subetapa && (
            <span
              className={cn(
                "rounded-full border px-1.5 py-0.5 text-[10px] font-semibold",
                SUBETAPA_ESTILO[ordem.status] ?? "border-border bg-muted text-ink",
              )}
            >
              {subetapa}
            </span>
          )}
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
              ordem.classificacao_tempo === "rapido_40min"
                ? "bg-green/25 text-green-text"
                : "bg-navy/10 text-navy",
            )}
          >
            {ordem.classificacao_tempo === "rapido_40min" ? "Rápido" : "Complexo"}
            <span className="sr-only">: {TIPO_TEMPO_LABEL[ordem.classificacao_tempo]}</span>
          </span>
        </div>
      </header>

      <div className="min-w-0">
        <p className="truncate text-sm leading-snug font-semibold text-ink" title={ordem.cliente_nome}>
          {ordem.cliente_nome}
        </p>
        <p className="truncate text-xs text-muted-foreground" title={ordem.maquina}>
          {ordem.maquina}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3 shrink-0 text-navy/70" aria-hidden="true" />
          {formatarMinutos(ordem.duracao_prevista_min)}
        </span>
        <span className={cn("inline-flex items-center gap-1", atrasada && "font-semibold text-red-700")}>
          <CalendarClock className="size-3 shrink-0 text-navy/70" aria-hidden="true" />
          {formatarPrevisaoCurta(ordem.previsao_entrega)}
          {atrasada && " · Atrasada"}
        </span>
      </div>

      {/* Ações simplificadas e diretas para cada etapa */}
      <div className="flex flex-col gap-1.5 border-t border-border/80 pt-2">
        {(ordem.status === "recebida" || ordem.status === "diagnostico") && (
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onAbrirOrcamento(ordem)}
            className="inline-flex h-8 cursor-pointer items-center justify-between gap-1.5 rounded-lg bg-navy/8 px-2.5 text-xs font-semibold text-navy transition-[background-color,transform] duration-150 hover:bg-navy/15 focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
              {precisaIniciarDiagnosticoParaOrcamento(ordem.status) ? "Fazer orçamento" : "Abrir orçamento"}
            </span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({ordem.numero_os})</span>
          </button>
        )}

        {ordem.status === "aguardando_aprovacao" && (
          <>
            {podeIrBancada && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "em_bancada")}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-navy px-2.5 text-xs font-semibold text-paper transition-[background-color,transform] duration-150 hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Play className="size-3 shrink-0" aria-hidden="true" />
                Iniciar conserto
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                to={`/orcamento?os=${encodeURIComponent(ordem.id)}`}
                className="inline-flex h-7 items-center justify-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-navy transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-navy"
              >
                Ver orçamento
              </Link>
              {podeRecusar && (
                <button
                  type="button"
                  disabled={desabilitado}
                  onClick={() => onMover(ordem, "recusada")}
                  className="inline-flex h-7 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-card px-2 text-[11px] font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Recusar
                  <span className="sr-only"> ({ordem.numero_os})</span>
                </button>
              )}
            </div>
          </>
        )}

        {ordem.status === "em_bancada" && (
          <div className="flex flex-col gap-1.5">
            {podeIrPronta && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "pronta")}
                className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-navy px-2.5 text-xs font-semibold text-paper transition-[background-color,transform] duration-150 hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check className="size-3.5 shrink-0" aria-hidden="true" />
                Marcar pronta
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
            {podeIrPeca && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "aguardando_peca")}
                className="inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-orange-300 bg-orange-50/70 px-2.5 text-[11px] font-semibold text-orange-900 transition-[background-color,transform] duration-150 hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <PauseCircle className="size-3.5 shrink-0" aria-hidden="true" />
                Falta peça
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
          </div>
        )}

        {ordem.status === "aguardando_peca" && podeIrBancada && (
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onMover(ordem, "em_bancada")}
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-navy/30 bg-card px-2.5 text-xs font-semibold text-navy transition-[background-color,transform] duration-150 hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="size-3 shrink-0" aria-hidden="true" />
            Peça chegou · Retomar
            <span className="sr-only"> ({ordem.numero_os})</span>
          </button>
        )}

        {vaiParaEntrega && (
          <Link
            to={`/entrega?os=${encodeURIComponent(ordem.id)}`}
            className="inline-flex h-8 items-center justify-between gap-1.5 rounded-lg bg-green/25 px-2.5 text-xs font-semibold text-green-text transition-colors hover:bg-green/35 focus-visible:outline-2 focus-visible:outline-navy"
          >
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="size-3.5 shrink-0" aria-hidden="true" />
              Registrar entrega
            </span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({ordem.numero_os})</span>
          </Link>
        )}
      </div>
    </article>
  );
}
