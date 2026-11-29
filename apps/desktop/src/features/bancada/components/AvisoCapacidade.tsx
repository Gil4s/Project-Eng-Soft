import { Clock, TriangleAlert, Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "../../../lib/utils";
import { avaliarCapacidade, formatarMinutos, type CapacidadeBancada } from "../bancada.model";

interface AvisoCapacidadeProps {
  capacidade: CapacidadeBancada;
}

// RN05: resumo das duas medidas de capacidade e, no limite, o aviso âmbar para priorizar as OS
// em estágio final. É só um aviso: não bloqueia nenhuma ação.
export function AvisoCapacidade({ capacidade }: AvisoCapacidadeProps) {
  const { lotacao, hoje } = capacidade;
  const aviso = avaliarCapacidade(capacidade);

  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card size="sm" className={cn(lotacao.acima_do_limite && "border-amber-300 bg-amber-50/70")}>
          <CardContent className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Wrench className="size-4 text-navy" aria-hidden="true" />
              <dt>Máquinas na oficina</dt>
            </div>
            <dd
              className={cn(
                "text-sm font-bold tabular-nums",
                lotacao.acima_do_limite ? "text-amber-900" : "text-navy",
              )}
            >
              {lotacao.maquinas_na_oficina} de {lotacao.limite_maquinas}
            </dd>
          </CardContent>
        </Card>

        <Card size="sm" className={cn(hoje.funciona && hoje.lotado && "border-amber-300 bg-amber-50/70")}>
          <CardContent className="flex items-center justify-between gap-3 py-1">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock className="size-4 text-navy" aria-hidden="true" />
              <dt>Bancada hoje</dt>
            </div>
            <dd
              className={cn(
                "text-sm font-bold tabular-nums",
                hoje.funciona && hoje.lotado ? "text-amber-900" : "text-navy",
              )}
            >
              {hoje.funciona
                ? `${formatarMinutos(hoje.minutos_ocupados)} de ${formatarMinutos(hoje.capacidade_min)}`
                : "oficina fechada"}
            </dd>
          </CardContent>
        </Card>
      </dl>

      <div role="status" aria-live="polite">
        {aviso.ativo && (
          <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-semibold">Bancada no limite</p>
              {aviso.motivos.map((motivo) => (
                <p key={motivo}>{motivo}</p>
              ))}
              <p className="text-amber-900">
                Priorize as OS em Bancada e avise os clientes das Prontas antes de aceitar novos serviços
                complexos.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
