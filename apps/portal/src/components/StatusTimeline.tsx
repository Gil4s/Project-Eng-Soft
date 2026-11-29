import { STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import { Check, Circle, CircleDot, PauseCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type StatusFluxoPrincipal =
  "recebida" | "diagnostico" | "aguardando_aprovacao" | "em_bancada" | "pronta" | "entregue";

interface EtapaLinhaTempo {
  status: StatusFluxoPrincipal;
  descricao: string;
}

const ETAPAS_PRINCIPAIS: readonly EtapaLinhaTempo[] = [
  { status: "recebida", descricao: "Máquina registrada na oficina." },
  { status: "diagnostico", descricao: "Técnico avaliando o defeito." },
  { status: "aguardando_aprovacao", descricao: "Orçamento aguardando sua confirmação." },
  { status: "em_bancada", descricao: "Conserto em execução na bancada." },
  { status: "pronta", descricao: "Serviço concluído e liberado para retirada." },
  { status: "entregue", descricao: "Máquina entregue e OS encerrada." },
];

type EstadoEtapa = "concluida" | "atual" | "pendente";

function calcularEstadoEtapa(statusAtual: StatusOS, indiceEtapa: number): EstadoEtapa {
  if (statusAtual === "aguardando_peca") {
    // Passou por recebida, diagnostico, aguardando_aprovacao e entrou em bancada antes de aguardar peça.
    return indiceEtapa <= 3 ? "concluida" : "pendente";
  }
  if (statusAtual === "recusada") {
    // Passou até aguardando_aprovacao, onde o orçamento foi recusado.
    return indiceEtapa <= 2 ? "concluida" : "pendente";
  }

  const indiceAtual = ETAPAS_PRINCIPAIS.findIndex((etapa) => etapa.status === statusAtual);
  if (indiceEtapa < indiceAtual) return "concluida";
  if (indiceEtapa === indiceAtual) return "atual";
  return "pendente";
}

export interface StatusTimelineProps {
  status: StatusOS;
}

// Linha do tempo visual das etapas da OS (RF07, CSU08), com tratamento dos desvios Aguardando Peça e Recusada.
export function StatusTimeline({ status }: StatusTimelineProps) {
  const etapasVisiveis = status === "recusada" ? ETAPAS_PRINCIPAIS.slice(0, 3) : ETAPAS_PRINCIPAIS;

  return (
    <section aria-labelledby="timeline-titulo" className="flex flex-col gap-3">
      <h3 id="timeline-titulo" className="text-sm font-semibold text-navy">
        Andamento do conserto
      </h3>

      <ol className="flex flex-col" aria-label="Etapas da ordem de serviço">
        {etapasVisiveis.map((etapa, indice) => {
          const estado = calcularEstadoEtapa(status, indice);
          const temDesvioAposEsta =
            (status === "aguardando_peca" && etapa.status === "em_bancada") ||
            (status === "recusada" && etapa.status === "aguardando_aprovacao");
          const ehUltimoItem = indice === etapasVisiveis.length - 1 && !temDesvioAposEsta;
          const isProntaAtual = estado === "atual" && etapa.status === "pronta";

          return (
            <li key={etapa.status} className="flex flex-col">
              <div aria-current={estado === "atual" ? "step" : undefined} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                      estado === "concluida" && "border-navy bg-navy text-paper",
                      estado === "atual" &&
                        !isProntaAtual &&
                        "border-navy bg-navy/10 text-navy ring-4 ring-navy/10",
                      isProntaAtual && "border-green-text bg-green/25 text-green-text ring-4 ring-green/25",
                      estado === "pendente" && "border-slate-300 bg-paper text-slate-400",
                    )}
                  >
                    {estado === "concluida" ? (
                      <Check className="size-4 stroke-[2.5]" />
                    ) : estado === "atual" ? (
                      <CircleDot className="size-4" />
                    ) : (
                      <Circle className="size-3" />
                    )}
                  </span>

                  {!ehUltimoItem && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "my-1 w-0.5 flex-1 min-h-6 rounded-full",
                        estado === "concluida" ? "bg-navy/50" : "bg-slate-200",
                      )}
                    />
                  )}
                </div>

                <div className={cn("flex flex-col pb-4", ehUltimoItem && "pb-0")}>
                  <span
                    className={cn(
                      "text-sm leading-tight",
                      estado === "atual" && "font-bold text-navy",
                      isProntaAtual && "text-green-text",
                      estado === "concluida" && "font-semibold text-ink",
                      estado === "pendente" && "font-medium text-ink/55",
                    )}
                  >
                    {STATUS_OS_LABEL[etapa.status]}
                  </span>
                  <span
                    className={cn("mt-0.5 text-xs", estado === "pendente" ? "text-ink/50" : "text-ink/75")}
                  >
                    {etapa.descricao}
                  </span>
                </div>
              </div>

              {status === "aguardando_peca" && etapa.status === "em_bancada" && (
                <div aria-current="step" className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-orange-400 bg-orange-100 text-orange-800 ring-4 ring-orange-100"
                    >
                      <PauseCircle className="size-4" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="my-1 min-h-6 w-0.5 flex-1 rounded-full bg-slate-200"
                    />
                  </div>
                  <div className="mb-4 flex-1 rounded-xl border border-orange-200 bg-orange-50/90 px-3 py-2.5">
                    <p className="text-sm font-bold text-orange-900">{STATUS_OS_LABEL.aguardando_peca}</p>
                    <p className="mt-0.5 text-xs text-orange-900/80">
                      Reparo pausado temporariamente enquanto aguardamos a chegada da peça necessária.
                    </p>
                  </div>
                </div>
              )}

              {status === "recusada" && etapa.status === "aguardando_aprovacao" && (
                <div aria-current="step" className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="flex size-7 shrink-0 items-center justify-center rounded-full border border-red-400 bg-red-100 text-red-700 ring-4 ring-red-100"
                    >
                      <XCircle className="size-4" />
                    </span>
                  </div>
                  <div className="flex-1 rounded-xl border border-red-200 bg-red-50/90 px-3 py-2.5">
                    <p className="text-sm font-bold text-red-900">{STATUS_OS_LABEL.recusada}</p>
                    <p className="mt-0.5 text-xs text-red-900/80">
                      Orçamento não aprovado. A máquina pode ser retirada no balcão sem custo de reparo.
                    </p>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
