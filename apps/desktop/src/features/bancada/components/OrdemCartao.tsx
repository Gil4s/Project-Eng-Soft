import { TIPO_TEMPO_LABEL, type StatusOS } from "@costuraos/shared";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  FileText,
  PackageCheck,
  PauseCircle,
  Play,
  Check,
} from "lucide-react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router";
import { cn } from "../../../lib/utils";
import { ValorPedido } from "@/components/ValorPedido";
import {
  SUBETAPA_ENTRADA_LABEL,
  estaAtrasada,
  formatarMinutos,
  precisaIniciarDiagnosticoParaOrcamento,
  type OrdemNaBancada,
} from "../bancada.model";
import "./OrdemCartao.css";

interface OrdemCartaoProps {
  ordem: OrdemNaBancada;
  proximosStatus: readonly StatusOS[];
  agora: Date;
  movendo: boolean;
  desabilitado: boolean;
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
  onAbrirOrcamento: (ordem: OrdemNaBancada) => void;
  arrastando?: boolean;
  onIniciarArraste?: (evento: ReactPointerEvent<HTMLElement>, ordem: OrdemNaBancada) => void;
}

function formatarPrevisaoCurta(iso: string | null): string {
  if (!iso) return "Sem previsão";
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "Sem previsão";
  return format(data, "dd/MM 'às' HH'h'", { locale: ptBR });
}

// Base dos botões; a cor vem das classes ordem-acao-* do CSS.
const ACAO =
  "ordem-acao inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-semibold focus-visible:outline-2 focus-visible:outline-navy active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

export function OrdemCartao({
  ordem,
  proximosStatus,
  agora,
  movendo,
  desabilitado,
  onMover,
  onAbrirOrcamento,
  arrastando = false,
  onIniciarArraste,
}: OrdemCartaoProps) {
  const atrasada = estaAtrasada(ordem, agora);
  const subetapa = SUBETAPA_ENTRADA_LABEL[ordem.status];
  const tituloId = `ordem-${ordem.id}-titulo`;
  const podeIrBancada = proximosStatus.includes("em_bancada");
  const podeIrPronta = proximosStatus.includes("pronta");
  const podeIrPeca = proximosStatus.includes("aguardando_peca");
  const podeRecusar = proximosStatus.includes("recusada");
  const vaiParaEntrega = ordem.status === "pronta" || ordem.status === "recusada";

  return (
    <article
      aria-labelledby={tituloId}
      aria-busy={movendo}
      data-tom={atrasada ? "atrasada" : ordem.status}
      data-arrastando={arrastando || undefined}
      onPointerDown={onIniciarArraste ? (evento) => onIniciarArraste(evento, ordem) : undefined}
      className={cn("ordem-cartao flex flex-col gap-2 rounded-xl p-3", movendo && "opacity-60")}
    >
      <header className="flex items-center justify-between gap-1.5">
        <h3 className="shrink-0 font-mono text-xs font-bold tracking-tight text-navy tabular-nums">
          <Link
            to={`/pedidos?os=${encodeURIComponent(ordem.id)}`}
            aria-label={`Ver detalhes de ${ordem.numero_os}`}
            className="rounded-sm underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-navy"
          >
            <span id={tituloId}>{ordem.numero_os}</span>
          </Link>
        </h3>
        <div className="flex min-w-0 items-center gap-1">
          {subetapa && (
            <span className="ordem-selo truncate rounded-full px-1.5 py-0.5 text-[10px] font-bold">
              {subetapa}
            </span>
          )}
          <span className="ordem-selo shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold">
            {ordem.classificacao_tempo === "rapido_40min" ? "Rápido" : "Complexo"}
            <span className="sr-only">: {TIPO_TEMPO_LABEL[ordem.classificacao_tempo]}</span>
          </span>
        </div>
      </header>

      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm leading-snug font-bold text-ink" title={ordem.cliente_nome}>
            {ordem.cliente_nome}
          </p>
          <p className="truncate text-xs text-ink/80" title={ordem.maquina}>
            {ordem.maquina}
          </p>
          {ordem.servico_nome && (
            <p className="truncate text-xs text-ink/80" title={ordem.servico_nome}>
              {ordem.servico_nome}
            </p>
          )}
        </div>
        <ValorPedido status={ordem.status} total={ordem.valor_total} className="shrink-0 text-right" />
      </div>

      <div className="flex items-center gap-x-3 overflow-hidden text-[11px] whitespace-nowrap text-ink/80">
        <span className="inline-flex shrink-0 items-center gap-1">
          <Clock className="size-3 shrink-0" aria-hidden="true" />
          {formatarMinutos(ordem.duracao_prevista_min)}
        </span>
        <span className={cn("inline-flex min-w-0 items-center gap-1", atrasada && "font-bold text-red-900")}>
          <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {formatarPrevisaoCurta(ordem.previsao_entrega)}
            {atrasada && " · Atrasada"}
          </span>
        </span>
      </div>

      {/* Ações simplificadas e diretas para cada etapa */}
      {/* Altura reservada para duas ações: todos os cartões ficam do mesmo tamanho. */}
      <div className="ordem-acoes mt-auto flex flex-col justify-end gap-1.5 border-t border-ink/10 pt-2">
        {(ordem.status === "recebida" || ordem.status === "diagnostico") && (
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onAbrirOrcamento(ordem)}
            className={cn(ACAO, "ordem-acao-clara h-8 justify-between text-xs")}
          >
            <span className="inline-flex items-center gap-1.5">
              <FileText className="size-3.5 shrink-0" aria-hidden="true" />
              {precisaIniciarDiagnosticoParaOrcamento(ordem.status) ? "Fazer orçamento" : "Abrir orçamento"}
            </span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({ordem.numero_os})</span>
          </button>
        )}

        {ordem.status === "aguardando_aprovacao" && (
          <>
            {podeIrBancada && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "em_bancada")}
                className={cn(ACAO, "ordem-acao-principal h-8 justify-center text-xs")}
              >
                <Play className="size-3 shrink-0" aria-hidden="true" />
                Iniciar conserto
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                to={`/pedidos?os=${encodeURIComponent(ordem.id)}`}
                className={cn(ACAO, "ordem-acao-clara h-7 justify-center text-[11px]")}
              >
                Ver orçamento
              </Link>
              {podeRecusar && (
                <button
                  type="button"
                  disabled={desabilitado}
                  onClick={() => onMover(ordem, "recusada")}
                  className={cn(ACAO, "ordem-acao-recusar h-7 justify-center text-[11px]")}
                >
                  Recusar
                  <span className="sr-only"> ({ordem.numero_os})</span>
                </button>
              )}
            </div>
          </>
        )}

        {ordem.status === "em_bancada" && (
          <div className="flex flex-col gap-1.5">
            {podeIrPronta && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "pronta")}
                className={cn(ACAO, "ordem-acao-principal h-8 justify-center text-xs")}
              >
                <Check className="size-3.5 shrink-0" aria-hidden="true" />
                Marcar pronta
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
            {podeIrPeca && (
              <button
                type="button"
                disabled={desabilitado}
                onClick={() => onMover(ordem, "aguardando_peca")}
                className={cn(ACAO, "ordem-acao-peca h-7 justify-center text-[11px]")}
              >
                <PauseCircle className="size-3.5 shrink-0" aria-hidden="true" />
                Falta peça
                <span className="sr-only"> ({ordem.numero_os})</span>
              </button>
            )}
          </div>
        )}

        {ordem.status === "aguardando_peca" && podeIrBancada && (
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onMover(ordem, "em_bancada")}
            className={cn(ACAO, "ordem-acao-principal h-8 justify-center text-xs")}
          >
            <Play className="size-3 shrink-0" aria-hidden="true" />
            Peça chegou · Retomar
            <span className="sr-only"> ({ordem.numero_os})</span>
          </button>
        )}

        {vaiParaEntrega && (
          <Link
            to={`/pedidos?retirada=1&os=${encodeURIComponent(ordem.id)}`}
            className={cn(ACAO, "ordem-acao-sucesso h-8 justify-between text-xs")}
          >
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="size-3.5 shrink-0" aria-hidden="true" />
              Registrar entrega
            </span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only"> ({ordem.numero_os})</span>
          </Link>
        )}
      </div>
    </article>
  );
}
