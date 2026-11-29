import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Clock,
  LoaderCircle,
  Radio,
  RefreshCw,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { AbrirServicoDialog } from "@/features/ordens/components/AbrirServicoDialog";
import { cn } from "@/lib/utils";
import type { OrdemNaAgenda } from "./agenda.gateway";
import {
  calcularIntervaloGradeMensal,
  destinoOrdemNaAgenda,
  gerarGradeMensal,
  listarEntregasAtrasadas,
  selecionarProximasEntregas,
  type DiaGradeAgenda,
  type NivelCalorDia,
} from "./agenda.model";
import { AgendaDiaDialog } from "./components/AgendaDiaDialog";
import { useAgendaMensal } from "./useAgenda";

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

const ESTILO_CALOR: Record<NivelCalorDia, string> = {
  fechada: "border-slate-200/80 bg-slate-100/75 text-slate-500 hover:border-slate-300",
  livre: "border-border/90 bg-white text-ink hover:border-navy/45 hover:bg-paper",
  baixo: "border-amber-200 bg-amber-50 text-amber-950 hover:border-amber-400",
  medio: "border-orange-300 bg-orange-100 text-orange-950 hover:border-orange-500",
  alto: "border-red-400 bg-red-200/90 text-red-950 hover:border-red-600",
  critico: "border-red-700 bg-red-600 text-white hover:bg-red-700",
};

const LEGENDA_CALOR: ReadonlyArray<{ nivel: NivelCalorDia; rotulo: string; amostra: string }> = [
  { nivel: "livre", rotulo: "Livre", amostra: "bg-white border-border" },
  { nivel: "baixo", rotulo: "Leve", amostra: "bg-amber-100 border-amber-300" },
  { nivel: "medio", rotulo: "Médio", amostra: "bg-orange-200 border-orange-400" },
  { nivel: "alto", rotulo: "Cheio", amostra: "bg-red-300 border-red-500" },
  { nivel: "critico", rotulo: "Lotado", amostra: "bg-red-600 border-red-700" },
];

function formatarMesAno(ano: number, mes: number): string {
  const data = new Date(ano, mes - 1, 1, 12, 0, 0);
  return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(data);
}

function formatarPrazoEntregaCard(iso: string | null, agora: Date): string {
  if (!iso) return "Sem previsão";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "Sem previsão";

  const hojeInicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime();
  const alvoInicio = new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
  const diffDias = Math.round((alvoInicio - hojeInicio) / 86_400_000);
  const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(data);

  if (diffDias === 0) return `Hoje · ${hora}`;
  if (diffDias === 1) return `Amanhã · ${hora}`;

  const dataCurta = new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(data);
  return `${dataCurta} · ${hora}`;
}

export interface AgendaPageProps {
  /** Data de referência opcional para testes determinísticos. */
  agoraReferencia?: Date;
}

// Agenda (RF08): Calendário Mensal Mapa de Calor grande à esquerda + 3 Próximas Entregas à direita
// + modal sobreposto ao clicar em qualquer dia.
export function AgendaPage({ agoraReferencia }: AgendaPageProps = {}) {
  const [referencia] = useState<Date>(() => agoraReferencia ?? new Date());
  const [ano, setAno] = useState(() => referencia.getFullYear());
  const [mes, setMes] = useState(() => referencia.getMonth() + 1);

  const [diaSelecionadoIso, setDiaSelecionadoIso] = useState<string | null>(null);
  const [atrasadasAberto, setAtrasadasAberto] = useState(false);
  const [modalServicoAberto, setModalServicoAberto] = useState(false);
  const [diaParaNovoServico, setDiaParaNovoServico] = useState<string | undefined>(undefined);

  const { data, isLoading, isError, error, isFetching, refetch } = useAgendaMensal(ano, mes);

  const { semanas } = useMemo(() => calcularIntervaloGradeMensal(ano, mes), [ano, mes]);

  const grade = useMemo(
    () => (data ? gerarGradeMensal(ano, mes, data.dias, data.ordens, referencia) : []),
    [ano, mes, data, referencia],
  );

  const proximasEntregas = useMemo(
    () => (data ? selecionarProximasEntregas(data.ordens, referencia, 3) : []),
    [data, referencia],
  );

  const entregasAtrasadas = useMemo(
    () => (data ? listarEntregasAtrasadas(data.ordens, referencia) : []),
    [data, referencia],
  );

  const diaSelecionado: DiaGradeAgenda | null = useMemo(
    () => (diaSelecionadoIso ? (grade.find((d) => d.diaIso === diaSelecionadoIso) ?? null) : null),
    [diaSelecionadoIso, grade],
  );

  function mudarMes(delta: number) {
    const proximo = new Date(ano, mes - 1 + delta, 1, 12, 0, 0);
    setAno(proximo.getFullYear());
    setMes(proximo.getMonth() + 1);
  }

  function irParaHoje() {
    setAno(referencia.getFullYear());
    setMes(referencia.getMonth() + 1);
  }

  function abrirNovoServico(diaIso?: string) {
    setDiaParaNovoServico(diaIso);
    setModalServicoAberto(true);
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle
            className="size-5 animate-spin text-navy motion-reduce:animate-none"
            aria-hidden="true"
          />
          Carregando agenda da oficina…
        </p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p>
          Não foi possível carregar a agenda. {error instanceof Error ? error.message : "Tente novamente."}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label="Agenda da oficina"
      className="grid h-full min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_330px] lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_360px]"
    >
      {/* Bloco principal esquerdo: Calendário Mensal Grande com Mapa de Calor */}
      <div className="flex min-h-[460px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs lg:h-full lg:min-h-0">
        {/* Cabeçalho compacto do calendário */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-paper px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Mês anterior"
              onClick={() => mudarMes(-1)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Button>
            <h2 className="min-w-[165px] text-center text-base font-bold text-navy capitalize">
              {formatarMesAno(ano, mes)}
            </h2>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Próximo mês"
              onClick={() => mudarMes(1)}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={irParaHoje} className="ml-1">
              Hoje
            </Button>
          </div>

          {/* Legenda visual do mapa de calor */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="hidden items-center gap-2 rounded-lg border border-border/80 bg-white px-2.5 py-1 text-[11px] text-muted-foreground sm:flex"
              aria-label="Legenda de intensidade de pedidos"
            >
              {LEGENDA_CALOR.map((item) => (
                <span key={item.nivel} className="inline-flex items-center gap-1">
                  <span aria-hidden="true" className={cn("size-2.5 rounded-xs border", item.amostra)} />
                  <span>{item.rotulo}</span>
                </span>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="Atualizar agenda"
              title="Atualizar agenda"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
            </Button>

            <Button
              type="button"
              onClick={() => abrirNovoServico(undefined)}
              className="h-9 gap-1.5 rounded-lg bg-navy px-3.5 text-xs font-bold text-paper hover:bg-navy/90 active:scale-[0.98]"
            >
              <ClipboardPlus className="size-4 text-green" aria-hidden="true" />
              Abrir Serviço
            </Button>
          </div>
        </header>

        {/* Cabeçalho dos dias da semana */}
        <div className="grid shrink-0 grid-cols-7 border-b border-border/70 bg-secondary/40 px-2.5 py-1.5 text-center text-[11px] font-bold tracking-wide text-navy uppercase">
          {DIAS_SEMANA.map((nome) => (
            <span key={nome}>{nome}</span>
          ))}
        </div>

        {/* Grade mensal 7 colunas preenchendo 100% da altura sem scroll */}
        <div
          className={cn(
            "grid min-h-0 flex-1 grid-cols-7 gap-1.5 p-2.5",
            semanas === 6 ? "grid-rows-6" : semanas === 4 ? "grid-rows-4" : "grid-rows-5",
          )}
        >
          {grade.map((dia) => {
            const critico = dia.nivelCalor === "critico";
            const labelPedidos =
              dia.osAgendadas === 0
                ? dia.funciona
                  ? "Livre"
                  : "Fechada"
                : `${dia.osAgendadas} ${dia.osAgendadas === 1 ? "pedido" : "pedidos"}`;

            return (
              <button
                key={dia.diaIso}
                type="button"
                onClick={() => setDiaSelecionadoIso(dia.diaIso)}
                aria-label={`${dia.diaIso}: ${labelPedidos}`}
                className={cn(
                  "flex min-h-0 cursor-pointer flex-col justify-between rounded-xl border p-2 text-left transition-[border-color,background-color,transform,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-navy focus-visible:outline-none active:scale-[0.98]",
                  ESTILO_CALOR[dia.nivelCalor],
                  !dia.pertenceAoMes && "opacity-45",
                  dia.eHoje && "ring-2 ring-navy ring-offset-1",
                )}
              >
                <div className="flex items-start justify-between gap-1">
                  <span
                    className={cn(
                      "text-sm leading-none font-bold tabular-nums",
                      dia.eHoje && !critico && "text-navy",
                    )}
                  >
                    {dia.numeroDia}
                  </span>
                  {dia.eHoje && (
                    <span
                      className={cn(
                        "rounded px-1 py-0.5 text-[9px] leading-none font-bold uppercase",
                        critico ? "bg-white/25 text-white" : "bg-navy text-paper",
                      )}
                    >
                      Hoje
                    </span>
                  )}
                </div>

                <div className="mt-auto flex flex-col gap-0.5">
                  {!dia.funciona ? (
                    <span className="truncate text-[11px] font-medium">Fechada</span>
                  ) : dia.osAgendadas > 0 ? (
                    <>
                      <span
                        className={cn(
                          "w-fit rounded-md px-1.5 py-0.5 text-[11px] leading-tight font-bold tabular-nums",
                          critico ? "bg-white/20 text-white" : "bg-white/75 text-current",
                        )}
                      >
                        {dia.osAgendadas} {dia.osAgendadas === 1 ? "pedido" : "pedidos"}
                      </span>
                      {dia.capacidadeMin > 0 && (
                        <span
                          className={cn(
                            "truncate text-[10px] font-medium tabular-nums",
                            critico ? "text-white/90" : "opacity-80",
                          )}
                        >
                          {formatarMinutos(dia.minutosOcupados)} · {dia.percentualOcupado}%
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/75">Livre</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel lateral direito: Top 3 Próximas Entregas a partir de hoje */}
      <aside
        aria-label="Próximas entregas"
        className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs lg:h-full"
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-paper px-4 py-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-bold text-navy">
              <CalendarClock className="size-4 shrink-0 text-navy" aria-hidden="true" />
              Próximas entregas
            </h2>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              3 entregas mais próximas a partir de hoje
            </p>
          </div>
          <Badge variant="secondary" className="shrink-0 gap-1 text-[10px]">
            <Radio className="size-3 text-green-text" aria-hidden="true" />
            Ao vivo
          </Badge>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain p-3">
          {proximasEntregas.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-paper px-4 py-8 text-center">
              <p className="text-sm font-semibold text-navy">Sem entregas agendadas</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Assim que novos serviços forem abertos, as 3 entregas mais próximas aparecem aqui
                automaticamente.
              </p>
            </div>
          ) : (
            proximasEntregas.map((ordem: OrdemNaAgenda, indice: number) => (
              <Link
                key={ordem.id}
                to={destinoOrdemNaAgenda(ordem)}
                className={cn(
                  "group flex flex-col gap-1.5 rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow] duration-150 hover:border-navy/45 hover:bg-paper hover:shadow-xs focus-visible:outline-2 focus-visible:outline-navy",
                  indice === 0 ? "border-navy/35 bg-navy/[0.03]" : "border-border bg-white",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[11px] font-bold capitalize",
                      indice === 0 ? "bg-navy text-paper" : "bg-secondary text-navy",
                    )}
                  >
                    {formatarPrazoEntregaCard(ordem.previsao_entrega, referencia)}
                  </span>
                  <StatusOSBadge status={ordem.status} />
                </div>

                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-bold text-ink" title={ordem.cliente_nome}>
                    {ordem.cliente_nome}
                  </p>
                  <ArrowRight
                    className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-navy"
                    aria-hidden="true"
                  />
                </div>

                <p className="truncate text-xs font-medium text-navy" title={ordem.maquina}>
                  <span className="font-mono">{ordem.numero_os}</span> · {ordem.maquina}
                </p>

                <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-1.5 text-[11px] text-muted-foreground">
                  <span className="truncate">{ordem.servico_nome}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink">
                    <Clock className="size-3 text-navy/70" aria-hidden="true" />
                    {formatarMinutos(ordem.duracao_prevista_min)}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        {entregasAtrasadas.length > 0 && (
          <footer className="shrink-0 border-t border-amber-200 bg-amber-50 p-2.5">
            <button
              type="button"
              onClick={() => setAtrasadasAberto(true)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1 text-left text-xs font-semibold text-amber-950 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="size-4 shrink-0 text-amber-700" aria-hidden="true" />
                {entregasAtrasadas.length}{" "}
                {entregasAtrasadas.length === 1 ? "entrega em atraso" : "entregas em atraso"}
              </span>
              <span className="underline underline-offset-2">Ver</span>
            </button>
          </footer>
        )}
      </aside>

      {/* Modal sobreposto com todas as demandas do dia clicado */}
      <AgendaDiaDialog
        dia={diaSelecionado}
        onOpenChange={(aberto) => {
          if (!aberto) setDiaSelecionadoIso(null);
        }}
        onAbrirServicoNoDia={(diaIso) => abrirNovoServico(diaIso)}
      />

      {/* Modal de entregas atrasadas */}
      <Dialog open={atrasadasAberto} onOpenChange={setAtrasadasAberto}>
        <DialogContent className="flex max-h-[82dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="shrink-0 border-b border-border bg-amber-50/70 px-6 py-4">
            <DialogTitle className="flex items-center gap-2 text-amber-950">
              <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
              Entregas em atraso ({entregasAtrasadas.length})
            </DialogTitle>
            <DialogDescription>
              Serviços com previsão anterior a hoje que ainda aguardam conclusão na bancada.
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
            <ul className="flex flex-col gap-2.5">
              {entregasAtrasadas.map((ordem) => (
                <li key={ordem.id}>
                  <Link
                    to={destinoOrdemNaAgenda(ordem)}
                    onClick={() => setAtrasadasAberto(false)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-card px-3.5 py-2.5 text-sm transition-colors hover:bg-amber-50/40"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-navy">
                        {ordem.numero_os} · {ordem.maquina}
                      </p>
                      <p className="truncate font-semibold text-ink">{ordem.cliente_nome}</p>
                      <p className="truncate text-xs text-muted-foreground">{ordem.servico_nome}</p>
                    </div>
                    <StatusOSBadge status={ordem.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal sobreposto Abrir Serviço (com data pré-preenchida ao vir do modal do dia) */}
      <AbrirServicoDialog
        open={modalServicoAberto}
        onOpenChange={(aberto) => {
          setModalServicoAberto(aberto);
          if (!aberto) setDiaParaNovoServico(undefined);
        }}
        previsaoDiaInicial={diaParaNovoServico}
        onSucesso={() => {
          void refetch();
        }}
      />
    </section>
  );
}
