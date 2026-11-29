import { ArrowDownToLine, LoaderCircle, PackageCheck, RefreshCw, TriangleAlert } from "lucide-react";
import { calculateProgressPercent } from "@/application/appUpdates";
import { cn } from "@/lib/utils";
import { useUpdates } from "./updateContext";

const RING_RADIUS = 10;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export interface UpdateIndicatorProps {
  variant?: "titlebar" | "header";
}

/**
 * Indicador compacto de atualizações para a barra da janela (Windows) ou cabeçalho web.
 * Abre o painel proprietário "Atualizações e sobre".
 */
export function UpdateIndicator({ variant = "header" }: UpdateIndicatorProps) {
  const { state, openPanel } = useUpdates();

  const isTitlebar = variant === "titlebar";
  const progress =
    state.kind === "downloading" ? calculateProgressPercent(state.downloadedBytes, state.totalBytes) : null;

  let label = "Atualizações e sobre";
  let shortTag: string | null = null;
  let accentClass = isTitlebar
    ? "text-paper/80 hover:bg-white/12 hover:text-paper"
    : "border-border bg-card text-navy hover:bg-muted";

  if (state.kind === "available") {
    label = `Nova versão ${state.update.version} disponível`;
    shortTag = `v${state.update.version}`;
    accentClass = isTitlebar
      ? "bg-green/20 text-green hover:bg-green/30 ring-1 ring-green/40"
      : "border-green/50 bg-accent text-green-text hover:bg-accent/80";
  } else if (state.kind === "downloading") {
    label = progress !== null ? `Baixando atualização (${progress}%)` : "Baixando atualização";
    shortTag = progress !== null ? `${progress}%` : "Baixando";
    accentClass = isTitlebar
      ? "bg-white/12 text-paper hover:bg-white/18"
      : "border-navy/25 bg-secondary text-navy hover:bg-secondary/80";
  } else if (state.kind === "ready_to_install") {
    label = `Atualização ${state.update.version} pronta para instalar`;
    shortTag = "Instalar";
    accentClass = isTitlebar
      ? "bg-green text-[#142544] font-semibold hover:brightness-105"
      : "border-green-text/40 bg-green text-[#142544] font-semibold hover:brightness-95";
  } else if (state.kind === "installing") {
    label = "Instalando atualização";
    shortTag = "Instalando";
    accentClass = isTitlebar ? "bg-white/12 text-paper" : "border-navy/25 bg-secondary text-navy";
  } else if (state.kind === "error") {
    label = "Falha ao verificar atualização. Clique para detalhes.";
    accentClass = isTitlebar
      ? "text-amber-300 hover:bg-white/12"
      : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100";
  }

  return (
    <button
      type="button"
      onClick={openPanel}
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1.5 rounded-md text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.98]",
        isTitlebar ? "h-7 px-2" : "h-8 border px-2.5 shadow-2xs",
        accentClass,
      )}
    >
      {state.kind === "downloading" ? (
        <span className="relative inline-flex size-4 items-center justify-center">
          <svg viewBox="0 0 24 24" className="size-4 -rotate-90" aria-hidden="true">
            <circle
              cx="12"
              cy="12"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="2.5"
            />
            <circle
              cx="12"
              cy="12"
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - (progress ?? 25) / 100)}
            />
          </svg>
        </span>
      ) : state.kind === "checking" || state.kind === "installing" ? (
        <LoaderCircle className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      ) : state.kind === "ready_to_install" ? (
        <PackageCheck className="size-3.5" aria-hidden="true" />
      ) : state.kind === "available" ? (
        <ArrowDownToLine className="size-3.5" aria-hidden="true" />
      ) : state.kind === "error" ? (
        <TriangleAlert className="size-3.5" aria-hidden="true" />
      ) : (
        <RefreshCw className="size-3.5" aria-hidden="true" />
      )}

      {shortTag ? (
        <span className="tabular-nums">{shortTag}</span>
      ) : (
        !isTitlebar && <span className="hidden sm:inline">Atualizações</span>
      )}
    </button>
  );
}
