import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, CalendarDays, Clock, Lock, Radio, RefreshCw, ShieldCheck, Wrench } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  buscarAgendaOperario,
  buscarDisponibilidadePublica,
  getSupabaseClient,
  isSupabaseConfigured,
  type AgendaOperarioSnapshot,
  type DiaDisponibilidadePublica,
  type ExecutorAgendaOperario,
  type ExecutorDisponibilidadePublica,
  type OrdemAgendaOperario,
} from "@/infrastructure/supabase";
import { cn } from "@/lib/utils";

export interface AgendaOnlineTabProps {
  authenticated: boolean;
  userEmail: string | null;
  onGoToAccount: () => void;
  carregarDisponibilidade?: ExecutorDisponibilidadePublica;
  carregarAgendaOperario?: ExecutorAgendaOperario;
}

type ModoAgenda = "cliente" | "operario";

function formatarDiaCurto(isoDia: string): { titulo: string; semana: string } {
  const [ano, mes, dia] = isoDia.split("-").map(Number);
  const dt = new Date(ano, (mes ?? 1) - 1, dia ?? 1);
  const semana = dt.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
  const dataFmt = dt.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  return {
    titulo: dataFmt,
    semana: semana.charAt(0).toUpperCase() + semana.slice(1),
  };
}

function formatarDuracao(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r === 0 ? `${h} h` : `${h} h ${r} min`;
}

function extrairChaveDia(iso: string | null): string {
  if (!iso) return "sem_previsao";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "sem_previsao";
  const ano = dt.getFullYear();
  const mes = String(dt.getMonth() + 1).padStart(2, "0");
  const dia = String(dt.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

const BADGE_LOTACAO: Record<
  DiaDisponibilidadePublica["status_lotacao"],
  { label: string; classes: string; barra: string }
> = {
  livre: {
    label: "Livre",
    classes: "bg-green/20 text-green-text border-green/40",
    barra: "bg-green-text",
  },
  parcial: {
    label: "Poucas vagas",
    classes: "bg-amber-100 text-amber-900 border-amber-300",
    barra: "bg-amber-500",
  },
  lotado: {
    label: "Lotado",
    classes: "bg-red-100 text-red-800 border-red-200",
    barra: "bg-red-500",
  },
  fechado: {
    label: "Fechado",
    classes: "bg-slate-100 text-slate-600 border-slate-200",
    barra: "bg-slate-300",
  },
};

export function AgendaOnlineTab({
  authenticated,
  userEmail,
  onGoToAccount,
  carregarDisponibilidade = buscarDisponibilidadePublica,
  carregarAgendaOperario = buscarAgendaOperario,
}: AgendaOnlineTabProps) {
  const [modo, setModo] = useState<ModoAgenda>(authenticated ? "operario" : "cliente");
  const [dias, setDias] = useState<DiaDisponibilidadePublica[]>([]);
  const [agendaOp, setAgendaOp] = useState<AgendaOperarioSnapshot | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const modoEfetivo: ModoAgenda = authenticated ? modo : "cliente";

  const recarregar = useCallback(() => {
    setCarregando(true);
    setErro(null);
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let ativo = true;

    async function buscar() {
      try {
        const disp = await carregarDisponibilidade(14);
        if (!ativo) return;
        setDias(disp);
        if (authenticated) {
          const op = await carregarAgendaOperario();
          if (!ativo) return;
          setAgendaOp(op);
        } else {
          setAgendaOp(null);
        }
        setErro(null);
      } catch (err) {
        if (!ativo) return;
        setErro(err instanceof Error ? err.message : "Não foi possível carregar a agenda agora.");
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void buscar();
    return () => {
      ativo = false;
    };
  }, [authenticated, carregarAgendaOperario, carregarDisponibilidade, refreshTick]);

  // Atualização em tempo real da fila do operário (RF08).
  useEffect(() => {
    if (!authenticated || !isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    const canal = client
      .channel("portal-agenda-operario")
      .on("postgres_changes", { event: "*", schema: "public", table: "ordens_servico" }, () => {
        setRefreshTick((n) => n + 1);
      })
      .subscribe();

    return () => {
      void client.removeChannel(canal);
    };
  }, [authenticated]);

  const proximoRapido = useMemo(() => dias.find((d) => d.aceita_rapido) ?? null, [dias]);
  const proximoComplexo = useMemo(() => dias.find((d) => d.aceita_complexo) ?? null, [dias]);

  const gruposOperario = useMemo(() => {
    const mapa = new Map<string, OrdemAgendaOperario[]>();
    for (const ordem of agendaOp?.ordens ?? []) {
      const chave = extrairChaveDia(ordem.previsao_entrega);
      const lista = mapa.get(chave) ?? [];
      lista.push(ordem);
      mapa.set(chave, lista);
    }
    return Array.from(mapa.entries());
  }, [agendaOp]);

  return (
    <div className="flex flex-col gap-4">
      {/* Cabeçalho + alternador de visão (Cliente vs Operário autenticado) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">Agenda da oficina</h1>
          <p className="text-xs text-ink/70 sm:text-sm">
            {modoEfetivo === "operario"
              ? "Fila ao vivo da bancada para execução (somente leitura)."
              : "Consulte os dias com vaga livre na bancada antes de trazer sua máquina."}
          </p>
        </div>

        <button
          type="button"
          onClick={recarregar}
          disabled={carregando}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-navy shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={cn("size-3.5", carregando && "animate-spin")} aria-hidden="true" />
          Atualizar
        </button>
      </div>

      {/* Alternador entre visão pública e visão do operário */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-navy/15 bg-slate-100/80 p-1">
        <button
          type="button"
          onClick={() => setModo("cliente")}
          className={cn(
            "h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors",
            modoEfetivo === "cliente" ? "bg-white text-navy shadow-xs" : "text-ink/70 hover:text-navy",
          )}
        >
          Disponibilidade (Cliente)
        </button>
        <button
          type="button"
          onClick={() => {
            if (!authenticated) {
              onGoToAccount();
              return;
            }
            setModo("operario");
          }}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors",
            modoEfetivo === "operario" ? "bg-navy text-paper shadow-xs" : "text-ink/70 hover:text-navy",
          )}
        >
          {!authenticated && <Lock className="size-3.5" aria-hidden="true" />}
          Fila da bancada (Operário)
        </button>
      </div>

      {erro && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{erro}</span>
        </div>
      )}

      {modoEfetivo === "cliente" ? (
        <>
          {/* Próximas datas sugeridas para o cliente */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-green/40 bg-white p-4 shadow-xs">
              <p className="text-[11px] font-bold tracking-wide text-green-text uppercase">
                Serviço rápido (~40 min)
              </p>
              <p className="mt-1 text-base font-bold text-navy">
                {proximoRapido
                  ? `${formatarDiaCurto(proximoRapido.dia).semana}, ${formatarDiaCurto(proximoRapido.dia).titulo}`
                  : "Consulte no balcão"}
              </p>
              <p className="mt-0.5 text-xs text-ink/65">
                Regulagem de ponto, revisão simples, troca de correia ou motor.
              </p>
            </div>

            <div className="rounded-2xl border border-navy/15 bg-white p-4 shadow-xs">
              <p className="text-[11px] font-bold tracking-wide text-navy uppercase">
                Serviço complexo (~4 h)
              </p>
              <p className="mt-1 text-base font-bold text-navy">
                {proximoComplexo
                  ? `${formatarDiaCurto(proximoComplexo.dia).semana}, ${formatarDiaCurto(proximoComplexo.dia).titulo}`
                  : "Consulte no balcão"}
              </p>
              <p className="mt-0.5 text-xs text-ink/65">
                Bordadeira computadorizada, desmontagem completa ou troca de placa.
              </p>
            </div>
          </div>

          {/* Lista de disponibilidade dos próximos 14 dias */}
          <section
            aria-label="Disponibilidade da bancada nos próximos dias"
            className="rounded-2xl border border-navy/15 bg-white p-4 shadow-xs"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-navy">
                <CalendarDays className="size-4 text-green-text" aria-hidden="true" />
                Próximos 14 dias na oficina
              </h2>
              <span className="text-[11px] text-ink/60">Atualizado em tempo real</span>
            </div>

            {carregando && dias.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink/65">Carregando agenda…</p>
            ) : dias.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink/65">
                Nenhum dia retornado pela agenda da oficina.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {dias.map((item) => {
                  const fmt = formatarDiaCurto(item.dia);
                  const badge = BADGE_LOTACAO[item.status_lotacao];
                  return (
                    <li
                      key={item.dia}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex min-w-[110px] items-center gap-2.5">
                        <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-slate-100 font-mono text-navy">
                          <span className="text-[10px] leading-none font-semibold uppercase">
                            {fmt.semana}
                          </span>
                          <span className="mt-0.5 text-xs leading-none font-bold">{fmt.titulo}</span>
                        </div>
                        <div className="min-w-0">
                          <span
                            className={cn(
                              "inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                              badge.classes,
                            )}
                          >
                            {badge.label}
                          </span>
                          {item.funciona && (
                            <p className="mt-0.5 text-[11px] text-ink/60">
                              {item.aceita_complexo
                                ? "Vaga p/ rápido e complexo"
                                : item.aceita_rapido
                                  ? "Vaga p/ serviço rápido"
                                  : "Sem vaga disponível"}
                            </p>
                          )}
                        </div>
                      </div>

                      {item.funciona && (
                        <div className="flex min-w-[120px] flex-1 flex-col items-end gap-1 sm:max-w-[160px]">
                          <span className="font-mono text-[11px] font-semibold text-navy tabular-nums">
                            {item.percentual_ocupado}% ocupado
                          </span>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={cn("h-full rounded-full", badge.barra)}
                              style={{ width: `${item.percentual_ocupado}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {!authenticated && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy/15 bg-navy/5 px-4 py-3 text-xs text-navy">
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-green-text" aria-hidden="true" />É
                técnico/operário da bancada? Entre para ver a fila detalhada em tempo real.
              </span>
              <button
                type="button"
                onClick={onGoToAccount}
                className="cursor-pointer rounded-lg bg-navy px-3 py-1.5 font-semibold text-paper transition-colors hover:bg-navy/90"
              >
                Acessar conta
              </button>
            </div>
          )}
        </>
      ) : (
        /* Visão do Operário / Técnico autenticado (somente leitura ao vivo) */
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy/15 bg-navy px-4 py-3 text-paper">
            <div className="flex items-center gap-2">
              <Radio className="size-4 text-green" aria-hidden="true" />
              <div className="text-xs">
                <p className="font-bold">Agenda do operário · Ao vivo</p>
                <p className="text-paper/75">{userEmail}</p>
              </div>
            </div>
            {agendaOp && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-xs font-bold tabular-nums",
                  agendaOp.acima_do_limite ? "bg-red-500 text-white" : "bg-white/15 text-paper",
                )}
              >
                {agendaOp.maquinas_na_oficina}/{agendaOp.limite_maquinas} máquinas na oficina
              </span>
            )}
          </div>

          {carregando && !agendaOp ? (
            <p className="py-8 text-center text-sm text-ink/65">Carregando fila da bancada…</p>
          ) : gruposOperario.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-ink/65">
              Nenhuma OS ativa agendada na bancada no momento.
            </div>
          ) : (
            gruposOperario.map(([chaveDia, lista]) => (
              <section key={chaveDia} className="rounded-2xl border border-navy/15 bg-white p-4 shadow-xs">
                <h2 className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2 text-sm font-bold text-navy">
                  <span>
                    {chaveDia === "sem_previsao"
                      ? "Sem previsão definida"
                      : `${formatarDiaCurto(chaveDia).semana}, ${formatarDiaCurto(chaveDia).titulo}`}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-navy tabular-nums">
                    {lista.length} OS
                  </span>
                </h2>

                <ul className="flex flex-col gap-2.5">
                  {lista.map((os) => (
                    <li key={os.id} className="rounded-xl border border-slate-200 bg-paper p-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-navy">{os.numero_os}</span>
                        <StatusBadge status={os.status} />
                      </div>
                      <p className="mt-1.5 flex items-center gap-1.5 font-semibold text-ink">
                        <Wrench className="size-3.5 shrink-0 text-navy" aria-hidden="true" />
                        <span>{os.maquina}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-ink/75">
                        Cliente: <strong className="font-medium">{os.cliente_nome}</strong>
                        {os.servico_nome ? ` · ${os.servico_nome}` : ""}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-ink/65">{os.defeito_relatado}</p>
                      <p className="mt-2 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-navy/80">
                        <Clock className="size-3" aria-hidden="true" />
                        {formatarDuracao(os.duracao_prevista_min)} estimados
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
      )}
    </div>
  );
}
