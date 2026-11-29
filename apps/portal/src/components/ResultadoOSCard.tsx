import { CalendarClock, CheckCircle2, ClipboardList, Info, RotateCcw, Wrench } from "lucide-react";
import { formatarPrevisaoEntrega, type ConsultaOSPublica } from "@/application/consultarOs";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusTimeline } from "@/components/StatusTimeline";

export interface ResultadoOSCardProps {
  dados: ConsultaOSPublica;
  onNovaConsulta: () => void;
}

// Cartão mobile-first com máquina, status, aviso de retirada (se Pronta), previsão, laudo e timeline.
export function ResultadoOSCard({ dados, onNovaConsulta }: ResultadoOSCardProps) {
  const previsaoFormatada = formatarPrevisaoEntrega(dados.previsao_entrega);
  const maquina = `${dados.marca} ${dados.modelo}`.trim();

  return (
    <article
      aria-labelledby="resultado-os-titulo"
      className="animate-portal-in flex flex-col gap-5 rounded-2xl border border-navy/15 bg-white p-5 shadow-sm sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-ink/60">Ordem de Serviço</span>
          <h2 id="resultado-os-titulo" className="text-xl font-bold tracking-tight text-navy">
            {dados.numero_os}
          </h2>
        </div>
        <StatusBadge status={dados.status} />
      </header>

      {dados.status === "pronta" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green/70 bg-green/20 p-4 text-green-text"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-bold">Sua máquina está pronta para retirada!</p>
            <p className="text-xs leading-relaxed text-ink/85">
              Você já pode comparecer à oficina para conferir os acessórios e retirar o equipamento.
            </p>
          </div>
        </div>
      )}

      {dados.status === "recusada" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"
        >
          <Info className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-bold">Orçamento recusado — retirada no balcão</p>
            <p className="text-xs leading-relaxed text-red-900/80">
              Sua máquina está aguardando retirada na oficina junto com os acessórios entregues na entrada.
            </p>
          </div>
        </div>
      )}

      {dados.status === "entregue" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden="true" />
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-bold">Ordem de serviço finalizada</p>
            <p className="text-xs leading-relaxed text-emerald-900/80">
              Esta máquina já foi retirada e entregue ao cliente.
            </p>
          </div>
        </div>
      )}

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-paper p-3.5">
          <Wrench className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <dt className="text-xs font-semibold text-ink/60">Máquina</dt>
            <dd className="mt-0.5 break-words text-sm font-semibold text-ink">{maquina}</dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-paper p-3.5">
          <CalendarClock className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <dt className="text-xs font-semibold text-ink/60">Previsão de entrega</dt>
            <dd className="mt-0.5 text-sm font-semibold text-ink">
              {previsaoFormatada ?? "A definir pela oficina"}
            </dd>
          </div>
        </div>
      </dl>

      <section aria-labelledby="laudo-titulo" className="rounded-xl border border-slate-200/80 bg-paper p-4">
        <div className="flex items-center gap-2 text-navy">
          <ClipboardList className="size-4 shrink-0" aria-hidden="true" />
          <h3 id="laudo-titulo" className="text-sm font-semibold">
            Laudo técnico
          </h3>
        </div>
        {dados.laudo_tecnico ? (
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">{dados.laudo_tecnico}</p>
        ) : (
          <p className="mt-2 text-sm text-ink/65">
            Laudo técnico ainda em elaboração pela equipe da oficina.
          </p>
        )}
      </section>

      <div className="border-t border-slate-200/80 pt-4">
        <StatusTimeline status={dados.status} />
      </div>

      <div className="border-t border-slate-200/80 pt-4">
        <button
          type="button"
          onClick={onNovaConsulta}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-navy/25 bg-white px-4 text-sm font-semibold text-navy transition-colors hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Consultar outra OS
        </button>
      </div>
    </article>
  );
}
