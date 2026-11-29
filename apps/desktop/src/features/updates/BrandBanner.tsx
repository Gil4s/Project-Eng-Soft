import { cn } from "@/lib/utils";

export interface BrandBannerProps {
  kicker?: string;
  badge?: string;
  className?: string;
}

/** Assinatura visual oficial do CosturaOS usada no topo das telas de atualização e novidades. */
export function BrandBanner({ kicker, badge, className }: BrandBannerProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-navy/15 bg-gradient-to-r from-navy via-[#1d345c] to-[#243e6a] px-4 py-3.5 text-paper shadow-xs",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-green via-[#b5df58] to-green/70"
      />
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-lg shadow-xs ring-1 ring-white/20"
            draggable={false}
          />
          <div className="min-w-0">
            {kicker && (
              <p className="text-[11px] font-semibold tracking-wide text-green uppercase">{kicker}</p>
            )}
            <p className="truncate text-base leading-tight font-bold tracking-tight text-paper">CosturaOS</p>
            <p className="truncate text-xs text-paper/75">Gestão de oficina · Máquinas de costura e bordar</p>
          </div>
        </div>
        {badge && (
          <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-paper">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
