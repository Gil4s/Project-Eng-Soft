import { STATUS_OS_LABEL, TIPO_TEMPO_LABEL, type StatusOS } from "@costuraos/shared";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarClock, Clock } from "lucide-react";
import { Link } from "react-router";
import { cn } from "../../../lib/utils";
import { STATUS_SO_PELA_ENTREGA, estaAtrasada, type OrdemNaBancada } from "../bancada.model";

interface OrdemCartaoProps {
  ordem: OrdemNaBancada;
  proximosStatus: readonly StatusOS[];
  agora: Date;
  movendo: boolean;
  desabilitado: boolean;
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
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
  const tituloId = `ordem-${ordem.id}-titulo`;

  return (
    <article
      aria-labelledby={tituloId}
      aria-busy={movendo}
      className={cn(
        "flex flex-col gap-2 rounded-md border bg-white p-3 shadow-sm",
        atrasada ? "border-red-300" : "border-ink/10",
        movendo && "opacity-60",
      )}
    >
      <header className="flex items-start justify-between gap-2">
        <h3 id={tituloId} className="font-semibold text-navy">
          {ordem.numero_os}
        </h3>
        <span
          className={cn(
            "rounded px-2 py-0.5 text-xs font-medium",
            ordem.classificacao_tempo === "rapido_40min"
              ? "bg-green/25 text-green-text"
              : "bg-navy/10 text-navy",
          )}
        >
          {ordem.classificacao_tempo === "rapido_40min" ? "Rápido" : "Complexo"}
          <span className="sr-only">: {TIPO_TEMPO_LABEL[ordem.classificacao_tempo]}</span>
        </span>
      </header>

      <div className="text-sm">
        <p className="font-medium">{ordem.cliente_nome}</p>
        <p className="text-ink/70">{ordem.maquina}</p>
      </div>

      <dl className="flex flex-col gap-1 text-xs text-ink/70">
        <div className="flex items-center gap-1">
          <Clock className="size-3.5" aria-hidden="true" />
          <dt className="sr-only">Duração prevista</dt>
          <dd>{formatarDuracao(ordem.duracao_prevista_min)}</dd>
        </div>
        <div className="flex items-center gap-1">
          <CalendarClock className="size-3.5" aria-hidden="true" />
          <dt>Previsão:</dt>
          <dd className={cn(atrasada && "font-semibold text-red-700")}>
            {ordem.previsao_entrega
              ? format(new Date(ordem.previsao_entrega), "dd/MM 'às' HH'h'", { locale: ptBR })
              : "sem previsão"}
            {atrasada && " (atrasada)"}
          </dd>
        </div>
      </dl>

      {(movimentosNoPainel.length > 0 || saiPelaEntrega) && (
        <div className="flex flex-col gap-1 border-t border-ink/10 pt-2">
          {movimentosNoPainel.map((status) => (
            <button
              key={status}
              type="button"
              disabled={desabilitado}
              onClick={() => onMover(ordem, status)}
              className="rounded border border-navy/30 px-2 py-1 text-left text-sm text-navy hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mover para {STATUS_OS_LABEL[status]}
              <span className="sr-only"> ({ordem.numero_os})</span>
            </button>
          ))}
          {saiPelaEntrega && (
            <Link
              to="/entrega"
              className="text-sm text-green-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-navy"
            >
              Retirada pela tela de Entrega
              <span className="sr-only"> ({ordem.numero_os})</span>
            </Link>
          )}
        </div>
      )}
    </article>
  );
}

function formatarDuracao(minutos: number): string {
  return minutos >= 60 ? `~${Math.round(minutos / 60)} h de bancada` : `~${minutos} min de bancada`;
}
