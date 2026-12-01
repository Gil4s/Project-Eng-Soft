import type { StatusOS } from "@costuraos/shared";
import { formatarMoeda } from "@/features/entrega/entrega.model";
import { cn } from "@/lib/utils";

export function ValorPedido({
  status,
  total,
  recebido,
  className,
}: {
  status: StatusOS;
  total: number | undefined;
  recebido?: number | null;
  className?: string;
}) {
  let rotulo = "Valor cobrado";
  let valor = total;
  if (status === "recusada") {
    rotulo = "Sem cobrança";
    valor = undefined;
  } else if (recebido != null) {
    rotulo = "Recebido";
    valor = recebido;
  } else if (
    status === "recebida" ||
    status === "diagnostico" ||
    status === "aguardando_aprovacao" ||
    status === "entregue"
  ) {
    rotulo = "Orçamento";
    if (total === 0 && (status === "recebida" || status === "diagnostico")) valor = undefined;
  }

  return (
    <span className={cn("inline-flex flex-col leading-tight", className)}>
      <span className="text-[11px] text-ink/75">{rotulo}</span>
      {rotulo !== "Sem cobrança" && (
        <strong className="text-sm font-bold text-navy tabular-nums">
          {valor === undefined ? "A definir" : formatarMoeda(valor)}
        </strong>
      )}
    </span>
  );
}
