import { STATUS_OS_LABEL, TIPO_TEMPO_LABEL, type StatusOS } from "@costuraos/shared";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ArrowRight, CalendarClock, Clock, FileText, PackageCheck } from "lucide-react";
import { Link } from "react-router";
import { cn } from "../../../lib/utils";
import { STATUS_SO_PELA_ENTREGA, estaAtrasada, formatarMinutos, type OrdemNaBancada } from "../bancada.model";

interface OrdemCartaoProps {
  ordem: OrdemNaBancada;
  proximosStatus: readonly StatusOS[];
  agora: Date;
  movendo: boolean;
  desabilitado: boolean;
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
}

function formatarPrevisaoSegura(iso: string | null): string {
  if (!iso) return "sem previsão";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "sem previsão";
  return format(data, "dd/MM 'às' HH'h'", { locale: ptBR });
}

export function OrdemCartao({
  ordem,
  proximosStatus,
  agora,
  movendo,
  desabilitado,
  onMover,
}: OrdemCartaoProps) {
  const atrasada = estaAtrasada(ordem, agora);
  const movimentosNoPainel = proximosStatus.filter((status) => !STATUS_SO_PELA_ENTREGA.includes(status));
  const saiPelaEntrega = proximosStatus.some((status) => STATUS_SO_PELA_ENTREGA.includes(status));
  const vaiParaOrcamento = ordem.status === "diagnostico" || ordem.status === "aguardando_aprovacao";
  const tituloId = `ordem-${ordem.id}-titulo`;

  return (
    <article
      aria-labelledby={tituloId}
      aria-busy={movendo}
      className={cn(
        "flex flex-col gap-2.5 rounded-xl border border-l-[3px] bg-card p-3.5 shadow-2xs transition-[border-color,box-shadow,transform,opacity] duration-150 hover:shadow-sm",
        atrasada
          ? "border-red-300 border-l-red-500 bg-red-50/30"
          : ordem.status === "pronta"
            ? "border-border border-l-emerald-500 hover:border-emerald-300"
            : ordem.classificacao_tempo === "rapido_40min"
              ? "border-border border-l-green-text hover:border-navy/35"
              : "border-border border-l-navy hover:border-navy/40",
        movendo && "opacity-60",
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <h3 id={tituloId} className="font-mono text-sm font-bold tracking-tight text-navy tabular-nums">
          {ordem.numero_os}
        </h3>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
            ordem.classificacao_tempo === "rapido_40min"
              ? "bg-green/25 text-green-text"
              : "bg-navy/10 text-navy",
          )}
        >
          {ordem.classificacao_tempo === "rapido_40min" ? "Rápido" : "Complexo"}
          <span className="sr-only">: {TIPO_TEMPO_LABEL[ordem.classificacao_tempo]}</span>
        </span>
      </header>

      <div className="min-w-0 text-sm">
        <p className="truncate font-semibold text-ink" title={ordem.cliente_nome}>
          {ordem.cliente_nome}
        </p>
        <p className="truncate text-xs text-muted-foreground" title={ordem.maquina}>
          {ordem.maquina}
        </p>
      </div>

      <dl className="flex flex-col gap-1 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0 text-navy/70" aria-hidden="true" />
          <dt className="sr-only">Duração prevista</dt>
          <dd>{formatarMinutos(ordem.duracao_prevista_min)} de bancada</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarClock className="size-3.5 shrink-0 text-navy/70" aria-hidden="true" />
          <dt>Previsão:</dt>
          <dd className={cn(atrasada && "font-semibold text-red-700")}>
            {formatarPrevisaoSegura(ordem.previsao_entrega)}
            {atrasada && " (atrasada)"}
          </dd>
        </div>
      </dl>

      {(movimentosNoPainel.length > 0 || saiPelaEntrega || vaiParaOrcamento) && (
        <div className="flex flex-col gap-1.5 border-t border-border pt-2.5">
          {vaiParaOrcamento && (
            <Link
              to={`/orcamento?os=${encodeURIComponent(ordem.id)}`}
              className="inline-flex items-center justify-between gap-1.5 rounded-lg bg-navy/8 px-2.5 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-navy/15 focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                Abrir laudo e orçamento
              </span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </Link>
          )}
          {movimentosNoPainel.map((status) => (
            <button
              key={status}
              type="button"
              disabled={desabilitado}
              onClick={() => onMover(ordem, status)}
              className="cursor-pointer rounded-lg border border-navy/25 bg-card px-2.5 py-1.5 text-left text-xs font-medium text-navy transition-[background-color,border-color,transform] duration-150 hover:border-navy/50 hover:bg-navy/5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mover para {STATUS_OS_LABEL[status]}
              <span className="sr-only"> ({ordem.numero_os})</span>
            </button>
          ))}
          {saiPelaEntrega && (
            <Link
              to={`/entrega?os=${encodeURIComponent(ordem.id)}`}
              className="inline-flex items-center justify-between gap-1.5 rounded-lg bg-green/20 px-2.5 py-1.5 text-xs font-semibold text-green-text transition-colors hover:bg-green/30 focus-visible:outline-2 focus-visible:outline-navy"
            >
              <span className="inline-flex items-center gap-1.5">
                <PackageCheck className="size-3.5 shrink-0" aria-hidden="true" />
                Retirada pela tela de Entrega
              </span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="sr-only"> ({ordem.numero_os})</span>
            </Link>
          )}
        </div>
      )}
    </article>
  );
}
