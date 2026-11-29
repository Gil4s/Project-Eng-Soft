import { TriangleAlert } from "lucide-react";
import { avaliarCapacidade, type CapacidadeBancada } from "../bancada.model";

interface AvisoCapacidadeProps {
  capacidade: CapacidadeBancada;
}

// RN05: exibe aviso compacto apenas quando a oficina atinge o limite físico ou de bancada.
// Os números ao vivo já ficam permanentes no cartão central da barra superior.
export function AvisoCapacidade({ capacidade }: AvisoCapacidadeProps) {
  const aviso = avaliarCapacidade(capacidade);

  if (!aviso.ativo) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex shrink-0 items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs text-amber-950"
    >
      <TriangleAlert className="size-4 shrink-0 text-amber-700" aria-hidden="true" />
      <p className="min-w-0 flex-1 truncate">
        <strong className="font-semibold">Bancada no limite:</strong> {aviso.motivos.join(" · ")}
      </p>
    </div>
  );
}
