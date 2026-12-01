import { ArrowRight, Check, Circle, CircleDot, X } from "lucide-react";
import type { ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import type { UpdateStepStatus } from "@/application/appUpdates";
import { cn } from "@/lib/utils";
import "./SynthesizedUpdateCard.css";

const WAVE_PATH =
  "M0 64 C100 34 200 34 300 64 C400 94 500 94 600 64 C700 34 800 34 900 64 C1000 94 1100 94 1200 64 L1200 0 L0 0 Z";

const STEP_LABELS: ReadonlyArray<Record<UpdateStepStatus, string>> = [
  { done: "Download concluído", active: "Baixando pacote", idle: "Download" },
  { done: "Assinatura conferida", active: "Conferindo assinatura", idle: "Assinatura" },
  { done: "Instalada", active: "Instalando", idle: "Instalação" },
];

export interface SynthesizedUpdateProgressProps {
  label: string;
  value?: string;
  /** `null` exibe a faixa deslizante quando o instalador não informa percentual. */
  percent: number | null;
  tone?: "brand" | "done";
  steps: readonly [UpdateStepStatus, UpdateStepStatus, UpdateStepStatus];
}

export function SynthesizedUpdateProgress({
  label,
  value,
  percent,
  tone = "brand",
  steps,
}: SynthesizedUpdateProgressProps) {
  const indeterminate = percent === null;

  return (
    <div className="mt-5 space-y-2.5 text-left">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold text-navy">{label}</span>
        {value && (
          <span className="font-mono text-xs font-semibold text-muted-foreground tabular-nums">{value}</span>
        )}
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : 100}
        aria-valuenow={indeterminate ? undefined : percent}
        aria-valuetext={indeterminate ? label : undefined}
        className="relative h-2 overflow-hidden rounded-full bg-[#edf1f6]"
      >
        <span
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-[width] duration-300",
            tone === "done"
              ? "bg-gradient-to-r from-[#4d7a14] to-[#99cc33]"
              : "bg-gradient-to-r from-navy to-green",
            indeterminate && "costura-update-bar-indeterminate",
          )}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>

      <ol className="grid grid-cols-1 gap-1.5 pt-0.5 text-[11px]">
        {steps.map((status, index) => {
          const Icon = status === "done" ? Check : status === "active" ? CircleDot : Circle;
          return (
            <li
              key={index}
              className={cn(
                "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5",
                status === "done" && "border-green/50 bg-accent/70 font-semibold text-green-text",
                status === "active" && "border-navy/30 bg-secondary font-semibold text-navy",
                status === "idle" && "border-border/80 bg-muted/40 text-muted-foreground",
              )}
            >
              <Icon
                className="size-3.5 shrink-0"
                strokeWidth={status === "done" ? 2.5 : 2}
                aria-hidden="true"
              />
              <span className="truncate">{STEP_LABELS[index][status]}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export interface SynthesizedUpdateCardProps {
  kicker: string;
  title: string;
  fromVersion?: string | null;
  toVersion?: string | null;
  singleVersion?: string | null;
  waves?: boolean;
  dismissible?: boolean;
  onClose?: () => void;
  progress?: ReactNode;
  children?: ReactNode;
  history?: ReactNode;
  actions?: ReactNode;
  actionsAlign?: "between" | "end";
}

/**
 * Cartão central sintetizado do CosturaOS sobre véu desfocado.
 * Compartilhado pelas telas de Nova versão, Atualizações e sobre e Novidades pós-atualização.
 */
export function SynthesizedUpdateCard({
  kicker,
  title,
  fromVersion,
  toVersion,
  singleVersion,
  waves = false,
  dismissible = true,
  onClose,
  progress,
  children,
  history,
  actions,
  actionsAlign = "end",
}: SynthesizedUpdateCardProps) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open && dismissible) onClose?.();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="costura-update-veil" />
        <Dialog.Viewport className="costura-update-viewport">
          <Dialog.Popup className="costura-update-card" data-com-detalhes={Boolean(history) || undefined}>
            {dismissible && onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar janela"
                className="absolute top-3 right-3 z-20 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-red-700 text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}

            <div className="costura-update-body">
              <div className="costura-update-resumo">
                {waves && (
                  <div className="costura-update-waves" aria-hidden="true">
                    <svg
                      className="costura-update-wave costura-update-wave-back"
                      viewBox="0 0 1200 120"
                      preserveAspectRatio="none"
                      focusable="false"
                    >
                      <path d={WAVE_PATH} />
                    </svg>
                    <svg
                      className="costura-update-wave costura-update-wave-front"
                      viewBox="0 0 1200 120"
                      preserveAspectRatio="none"
                      focusable="false"
                    >
                      <path d={WAVE_PATH} />
                    </svg>
                  </div>
                )}

                <div className="costura-update-conteudo relative z-10 min-h-0 flex-1 px-5 pt-6 pb-5 sm:px-7">
                  <div className="flex flex-wrap items-center gap-4 pr-9">
                    <div className="flex flex-col leading-tight">
                      <span className="text-[13px] font-bold tracking-tight text-slate-700">UFERSA</span>
                      <span className="text-[9.5px] font-semibold tracking-[0.09em] text-slate-500 uppercase">
                        Eng. de Software
                      </span>
                    </div>

                    <span aria-hidden="true" className="h-8 w-px bg-slate-200" />

                    <div className="flex items-center gap-2.5">
                      <img
                        src="/favicon.svg"
                        alt=""
                        aria-hidden="true"
                        width={36}
                        height={36}
                        className="size-9 shrink-0 rounded-lg shadow-xs ring-1 ring-navy/10"
                        draggable={false}
                      />
                      <div className="flex flex-col text-left leading-none">
                        <span className="text-[18px] font-extrabold tracking-tight text-navy">
                          Costura<span className="text-green-text">OS</span>
                        </span>
                        <span className="mt-0.5 text-[10.5px] font-semibold text-muted-foreground">
                          Gestão de Oficina
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 text-left">
                    <p className="text-[11px] font-bold tracking-[0.14em] text-green-text uppercase">
                      {kicker}
                    </p>
                    <Dialog.Title className="mt-1.5 text-[22px] leading-tight font-bold tracking-tight text-ink">
                      {title}
                    </Dialog.Title>

                    {fromVersion && toVersion ? (
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#f6f9fc] px-3.5 py-1 font-mono text-xs font-semibold text-slate-600 tabular-nums">
                        <span>v{fromVersion}</span>
                        <ArrowRight className="size-3.5 text-green-text" aria-hidden="true" />
                        <strong className="font-bold text-navy">v{toVersion}</strong>
                      </div>
                    ) : singleVersion ? (
                      <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#f6f9fc] px-3.5 py-1 font-mono text-xs font-semibold text-navy tabular-nums">
                        Versão {singleVersion}
                      </div>
                    ) : null}
                  </div>

                  {progress}
                  {children && <div className="mt-5">{children}</div>}
                </div>
              </div>
              {history && <aside className="costura-update-detalhes">{history}</aside>}
            </div>

            {actions && (
              <div
                className={cn(
                  "relative z-10 flex shrink-0 flex-wrap items-center gap-2.5 border-t border-slate-100 px-7 py-3.5",
                  actionsAlign === "between" ? "justify-between" : "justify-end",
                )}
              >
                {actions}
              </div>
            )}

            {/* Rodapé institucional */}
            <footer className="costura-update-rodape relative z-10 border-t border-slate-100 bg-[#f8fafc] px-6 py-2.5 text-center text-[11px] text-slate-500">
              <strong className="font-semibold text-navy">Equipe CosturaOS</strong> · Organização e precisão
              para oficinas de máquinas de costura e bordar
            </footer>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
