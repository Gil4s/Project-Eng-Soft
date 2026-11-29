import { TriangleAlert } from "lucide-react";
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
      <dl className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="text-ink/70">Máquinas na oficina</dt>
          <dd className={cn("font-semibold", lotacao.acima_do_limite && "text-amber-800")}>
            {lotacao.maquinas_na_oficina} de {lotacao.limite_maquinas}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-ink/70">Bancada hoje</dt>
          <dd className={cn("font-semibold", hoje.lotado && "text-amber-800")}>
            {hoje.funciona
              ? `${formatarMinutos(hoje.minutos_ocupados)} de ${formatarMinutos(hoje.capacidade_min)}`
              : "oficina fechada"}
          </dd>
        </div>
      </dl>

      <div role="status" aria-live="polite">
        {aviso.ativo && (
          <div className="flex gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-amber-900">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-semibold">Bancada no limite</p>
              {aviso.motivos.map((motivo) => (
                <p key={motivo}>{motivo}</p>
              ))}
              <p>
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
