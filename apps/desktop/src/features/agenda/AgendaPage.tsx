import { TIPO_TEMPO_LABEL, type StatusOS } from "@costuraos/shared";
import { AlertTriangle, CalendarDays, Clock, Radio, RefreshCw } from "lucide-react";
import { Link } from "react-router";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import type { OrdemNaAgenda } from "./agenda.gateway";
import { useAgendaTecnico } from "./useAgenda";

const JANELA_DIAS = 14;

function extrairDiaLocal(iso: string | null): string | null {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDiaAgenda(diaIso: string): string {
  const partes = diaIso.split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return diaIso;
  const data = new Date(partes[0]!, partes[1]! - 1, partes[2]!);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(data);
}

function destinoOrdemNaAgenda(ordem: OrdemNaAgenda): string {
  const status: StatusOS = ordem.status;
  if (status === "diagnostico" || status === "aguardando_aprovacao") {
    return `/orcamento?os=${encodeURIComponent(ordem.id)}`;
  }
  if (status === "pronta" || status === "recusada") {
    return `/entrega?os=${encodeURIComponent(ordem.id)}`;
  }
  return "/bancada";
}

// Agenda do técnico (RF08): visão somente leitura, atualizada em tempo real pelo Realtime do Supabase.
export function AgendaPage() {
  const { data, isLoading, isError, error, isFetching, refetch } = useAgendaTecnico(JANELA_DIAS);

  if (isLoading) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando agenda da bancada…
      </p>
    );
  }

  if (isError || !data) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p>
          Não foi possível carregar a agenda do técnico.{" "}
          {error instanceof Error ? error.message : "Tente novamente."}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
          Tentar novamente
        </Button>
      </div>
    );
  }

  const { lotacao, dias, ordens } = data;
  const primeiroDia = dias[0]?.dia ?? null;
  const diasSet = new Set(dias.map((d) => d.dia));

  const ordensPorDia = new Map<string, OrdemNaAgenda[]>();
  const ordensAtrasadasOuSemDia: OrdemNaAgenda[] = [];

  for (const ordem of ordens) {
    const chaveDia = extrairDiaLocal(ordem.previsao_entrega);
    if (chaveDia && diasSet.has(chaveDia)) {
      const lista = ordensPorDia.get(chaveDia) ?? [];
      lista.push(ordem);
      ordensPorDia.set(chaveDia, lista);
    } else {
      ordensAtrasadasOuSemDia.push(ordem);
    }
  }

  const totalMinutosFila = ordens.reduce((soma, o) => soma + o.duracao_prevista_min, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1.5">
            <Radio className="size-3.5 text-green-text" aria-hidden="true" />
            Ao vivo · somente leitura
          </Badge>
          <span className="text-xs text-muted-foreground">
            Atualiza automaticamente quando qualquer OS muda no balcão ou na bancada.
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isFetching}
          onClick={() => {
            void refetch();
          }}
        >
          <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
          Atualizar
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card size="sm" className={lotacao.acima_do_limite ? "border-amber-300 bg-amber-50/70" : undefined}>
          <CardHeader>
            <CardDescription>Espaço físico da oficina</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              {lotacao.maquinas_na_oficina} / {lotacao.limite_maquinas} máquinas
              {lotacao.acima_do_limite && (
                <AlertTriangle className="size-4 text-amber-700" aria-label="Acima do limite físico" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription>OS pendentes na bancada</CardDescription>
            <CardTitle className="text-xl">{ordens.length} ordens</CardTitle>
          </CardHeader>
        </Card>

        <Card size="sm">
          <CardHeader>
            <CardDescription>Carga prevista acumulada</CardDescription>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Clock className="size-4 text-navy" aria-hidden="true" />
              {formatarMinutos(totalMinutosFila)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {ordensAtrasadasOuSemDia.length > 0 && (
        <Card className="border-amber-300 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-950">
              <AlertTriangle className="size-4 text-amber-700" aria-hidden="true" />
              Fora da janela de {JANELA_DIAS} dias (anteriores ou sem previsão)
            </CardTitle>
            <CardDescription>
              Ordens que ocupam bancada com previsão anterior a hoje, posterior à janela ou sem data definida.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {ordensAtrasadasOuSemDia.map((ordem) => (
                <li
                  key={ordem.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm"
                >
                  <div className="flex flex-col">
                    <span className="font-semibold text-navy">
                      {ordem.numero_os} · {ordem.maquina}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {ordem.cliente_nome} · {ordem.servico_nome}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{formatarMinutos(ordem.duracao_prevista_min)}</Badge>
                    <StatusOSBadge status={ordem.status} />
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {dias.map((dia) => {
          const ordensDia = ordensPorDia.get(dia.dia) ?? [];
          const percentual =
            dia.capacidade_min > 0
              ? Math.min(Math.round((dia.minutos_ocupados / dia.capacidade_min) * 100), 100)
              : 0;
          const eHoje = dia.dia === primeiroDia;

          return (
            <Card
              key={dia.dia}
              size="sm"
              className={
                !dia.funciona
                  ? "bg-muted/50 opacity-75"
                  : dia.lotado
                    ? "border-amber-300 bg-amber-50/40"
                    : undefined
              }
            >
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 capitalize">
                    <CalendarDays className="size-4 text-navy" aria-hidden="true" />
                    {formatarDiaAgenda(dia.dia)}
                    {eHoje && <Badge variant="secondary">Hoje</Badge>}
                  </CardTitle>
                  {!dia.funciona ? (
                    <Badge variant="outline">Oficina fechada</Badge>
                  ) : dia.lotado ? (
                    <Badge className="bg-amber-600 text-white">Bancada lotada</Badge>
                  ) : (
                    <Badge variant="outline">{formatarMinutos(dia.minutos_livres)} livres</Badge>
                  )}
                </div>

                {dia.funciona && (
                  <div className="mt-2 flex flex-col gap-1.5">
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-valuenow={dia.minutos_ocupados}
                      aria-valuemin={0}
                      aria-valuemax={dia.capacidade_min}
                      aria-label={`Ocupação de ${formatarDiaAgenda(dia.dia)}`}
                    >
                      <div
                        className={`h-full rounded-full transition-all ${
                          dia.lotado ? "bg-amber-600" : percentual >= 80 ? "bg-amber-500" : "bg-navy"
                        }`}
                        style={{ width: `${percentual}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {formatarMinutos(dia.minutos_ocupados)} de {formatarMinutos(dia.capacidade_min)}
                      </span>
                      <span>
                        {dia.os_agendadas} {dia.os_agendadas === 1 ? "OS" : "OSs"}
                      </span>
                    </div>
                  </div>
                )}
              </CardHeader>

              {dia.funciona && (
                <CardContent>
                  {ordensDia.length === 0 ? (
                    <p className="text-xs text-muted-foreground">Nenhuma OS agendada para este dia.</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {ordensDia.map((ordem) => (
                        <li key={ordem.id}>
                          <Link
                            to={destinoOrdemNaAgenda(ordem)}
                            className="flex flex-col gap-1 rounded-lg border border-border bg-paper px-3 py-2 text-xs transition-colors hover:border-navy/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-navy"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono font-semibold text-navy">{ordem.numero_os}</span>
                              <StatusOSBadge status={ordem.status} />
                            </div>
                            <div className="text-ink">
                              {ordem.maquina} ·{" "}
                              <span className="text-muted-foreground">{ordem.cliente_nome}</span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-muted-foreground">
                              <span className="truncate">{ordem.servico_nome}</span>
                              <span className="shrink-0 font-medium text-ink">
                                {formatarMinutos(ordem.duracao_prevista_min)} ·{" "}
                                {TIPO_TEMPO_LABEL[ordem.classificacao_tempo]}
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
