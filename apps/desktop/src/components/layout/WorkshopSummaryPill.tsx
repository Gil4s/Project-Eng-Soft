import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient, isSupabaseConfigured } from "@/infrastructure/supabase";
import { cn } from "@/lib/utils";

interface WorkshopSummaryData {
  machinesInShop: number;
  machinesLimit: number;
  overLimit: boolean;
  todayOpen: boolean;
  todayOccupancyPct: number;
}

async function fetchWorkshopSummary(): Promise<WorkshopSummaryData | null> {
  if (!isSupabaseConfigured()) return null;
  const client = getSupabaseClient();
  const [lotacaoRes, ocupacaoRes] = await Promise.all([
    client.rpc("lotacao_oficina"),
    client.rpc("ocupacao_bancada", { p_dias: 1 }),
  ]);

  if (lotacaoRes.error || ocupacaoRes.error) return null;

  const lotacaoRow = Array.isArray(lotacaoRes.data)
    ? (lotacaoRes.data[0] as
        { maquinas_na_oficina?: number; limite_maquinas?: number; acima_do_limite?: boolean } | undefined)
    : undefined;
  const ocupacaoRow = Array.isArray(ocupacaoRes.data)
    ? (ocupacaoRes.data[0] as
        { funciona?: boolean; minutos_ocupados?: number; capacidade_min?: number } | undefined)
    : undefined;

  if (!lotacaoRow) return null;

  const cap = ocupacaoRow?.capacidade_min ?? 0;
  const used = ocupacaoRow?.minutos_ocupados ?? 0;
  const pct = cap > 0 ? Math.min(100, Math.round((used / cap) * 100)) : 0;

  return {
    machinesInShop: lotacaoRow.maquinas_na_oficina ?? 0,
    machinesLimit: lotacaoRow.limite_maquinas ?? 8,
    overLimit: Boolean(lotacaoRow.acima_do_limite),
    todayOpen: Boolean(ocupacaoRow?.funciona),
    todayOccupancyPct: pct,
  };
}

/**
 * Cartão central elevado na barra superior mostrando lotação física e ocupação da bancada ao vivo.
 */
export function WorkshopSummaryPill() {
  const { data } = useQuery({
    queryKey: ["ordens", "lotacao", "topbar"],
    queryFn: fetchWorkshopSummary,
    staleTime: 30_000,
    enabled: isSupabaseConfigured(),
  });

  if (!data) return null;

  const statusTone = data.overLimit
    ? "bg-red-500"
    : data.machinesInShop >= Math.max(1, data.machinesLimit - 1)
      ? "bg-amber-500"
      : "bg-green-text";

  return (
    <div
      role="status"
      aria-label={`Oficina: ${data.machinesInShop} de ${data.machinesLimit} máquinas. Bancada hoje: ${
        data.todayOpen ? `${data.todayOccupancyPct}%` : "fechada"
      }`}
      className="hidden h-11 shrink-0 items-center gap-3 rounded-xl border border-white/80 bg-white px-3.5 text-ink shadow-[0_2px_10px_rgba(10,27,44,0.22)] xl:flex"
    >
      <span
        aria-hidden="true"
        className={cn("size-2.5 shrink-0 rounded-full ring-4 ring-slate-100", statusTone)}
      />

      <div className="flex flex-col leading-tight">
        <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">Na oficina</span>
        <span className="font-mono text-xs font-bold text-navy tabular-nums">
          {data.machinesInShop}/{data.machinesLimit} máq.
        </span>
      </div>

      <span aria-hidden="true" className="h-6 w-px bg-slate-200" />

      <div className="flex flex-col leading-tight">
        <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">Bancada hoje</span>
        <span className="font-mono text-xs font-bold text-navy tabular-nums">
          {data.todayOpen ? `${data.todayOccupancyPct}%` : "Fechada"}
        </span>
      </div>
    </div>
  );
}
