import type { ReactNode } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatWindowClock, useWindowClock } from "./windowClock";

export interface DesktopTitlebarProps {
  version: string;
  contextLabel?: string | null;
  maximized: boolean;
  focused: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  onOpenAbout?: () => void;
  actions?: ReactNode;
}

/**
 * Barra superior própria da janela do CosturaOS no Windows:
 * esquerda com marca, versão, data e hora (arrastável); centro com a tela atual;
 * direita com indicadores do sistema e controles da janela.
 */
export function DesktopTitlebar({
  version,
  contextLabel,
  maximized,
  focused,
  onMinimize,
  onToggleMaximize,
  onClose,
  onOpenAbout,
  actions,
}: DesktopTitlebarProps) {
  const { date, time } = formatWindowClock(useWindowClock());

  return (
    <header
      aria-label="Janela do CosturaOS"
      className={cn(
        "relative z-50 grid h-[38px] shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)] items-stretch border-b border-white/10 bg-[#1a2e50] text-paper select-none print:hidden",
        !focused && "opacity-85",
      )}
    >
      <div data-tauri-drag-region className="flex min-w-0 items-center gap-2.5 overflow-hidden pl-3">
        <img
          src="/favicon.svg"
          alt=""
          width={22}
          height={22}
          className="pointer-events-none size-[22px] shrink-0 rounded-[5px] ring-1 ring-white/15"
          draggable={false}
        />
        <strong className="pointer-events-none text-xs font-bold tracking-tight whitespace-nowrap text-paper">
          CosturaOS
        </strong>
        <div
          role="group"
          aria-label={`Versão ${version}, ${date}, ${time}`}
          className="flex shrink-0 flex-col justify-center border-l border-white/15 pl-2.5 text-[10px] leading-[11.5px] font-semibold text-paper/70 tabular-nums"
        >
          {onOpenAbout ? (
            <button
              type="button"
              onClick={onOpenAbout}
              title="Atualizações e sobre o CosturaOS"
              aria-label={`Versão ${version} — abrir atualizações e sobre`}
              className="w-fit cursor-pointer rounded text-left text-green transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none"
            >
              v{version}
            </button>
          ) : (
            <span className="pointer-events-none text-green">v{version}</span>
          )}
          <span className="pointer-events-none">
            {date} · <time className="text-paper">{time}</time>
          </span>
        </div>
      </div>

      <div data-tauri-drag-region className="flex items-center justify-center px-3 *:pointer-events-none">
        {contextLabel && (
          <span className="max-w-[38vw] truncate rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-semibold whitespace-nowrap text-paper/95 ring-1 ring-white/15">
            {contextLabel}
          </span>
        )}
      </div>

      <div className="flex min-w-0 items-stretch justify-end">
        <div data-tauri-drag-region className="min-w-2 flex-1" />
        {actions && <div className="flex items-center gap-1 px-1.5">{actions}</div>}
        <nav aria-label="Controles da janela" className="flex items-stretch">
          <button
            type="button"
            onClick={onMinimize}
            title="Minimizar"
            aria-label="Minimizar janela"
            className="inline-flex w-11 cursor-pointer items-center justify-center text-paper/80 transition-colors hover:bg-white/12 hover:text-paper focus-visible:bg-white/15 focus-visible:outline-none"
          >
            <Minus className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            title={maximized ? "Restaurar janela" : "Maximizar janela"}
            aria-label={maximized ? "Restaurar janela" : "Maximizar janela"}
            className="inline-flex w-11 cursor-pointer items-center justify-center text-paper/80 transition-colors hover:bg-white/12 hover:text-paper focus-visible:bg-white/15 focus-visible:outline-none"
          >
            {maximized ? (
              <Copy className="size-3.5" aria-hidden="true" />
            ) : (
              <Square className="size-3" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Fechar CosturaOS"
            aria-label="Fechar CosturaOS"
            className="inline-flex w-11 cursor-pointer items-center justify-center text-paper/85 transition-colors hover:bg-red-600 hover:text-white focus-visible:bg-red-600 focus-visible:text-white focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
}
