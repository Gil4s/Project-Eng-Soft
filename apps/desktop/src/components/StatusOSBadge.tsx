import { STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<StatusOS, { badge: string; dot: string }> = {
  recebida: {
    badge: "border-slate-300 bg-slate-100 text-slate-800",
    dot: "bg-slate-500",
  },
  diagnostico: {
    badge: "border-navy/25 bg-navy/10 text-navy",
    dot: "bg-navy",
  },
  aguardando_aprovacao: {
    badge: "border-amber-300 bg-amber-100 text-amber-900",
    dot: "bg-amber-600",
  },
  em_bancada: {
    badge: "border-sky-300 bg-sky-100 text-sky-900",
    dot: "bg-sky-600",
  },
  aguardando_peca: {
    badge: "border-orange-300 bg-orange-100 text-orange-900",
    dot: "bg-orange-600",
  },
  pronta: {
    badge: "border-green/70 bg-green/25 text-green-text",
    dot: "bg-green-text",
  },
  entregue: {
    badge: "border-emerald-300 bg-emerald-100 text-emerald-900",
    dot: "bg-emerald-600",
  },
  recusada: {
    badge: "border-red-300 bg-red-100 text-red-800",
    dot: "bg-red-600",
  },
};

export interface StatusOSBadgeProps {
  status: StatusOS;
  showDot?: boolean;
  className?: string;
}

// Badge padronizado para os 8 status da OS (STATUS_OS_LABEL de @costuraos/shared).
export function StatusOSBadge({ status, showDot = true, className }: StatusOSBadgeProps) {
  const styles = STATUS_STYLE[status];

  return (
    <Badge variant="outline" data-status={status} className={cn("font-semibold", styles.badge, className)}>
      {showDot && <span aria-hidden="true" className={cn("size-1.5 rounded-full", styles.dot)} />}
      {STATUS_OS_LABEL[status]}
    </Badge>
  );
}
