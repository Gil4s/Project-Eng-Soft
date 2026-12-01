import { useEffect, useState } from "react";
import { ChevronDown, Package } from "lucide-react";
import { NavLink } from "react-router";

const monthFormat = new Intl.DateTimeFormat("pt-BR", { month: "short" });
const dayFormat = new Intl.DateTimeFormat("pt-BR", { weekday: "long" });

export function WorkshopCalendar({ receivedId }: { receivedId: string | null }) {
  const [today, setToday] = useState(() => new Date());
  const [lastAnimation, setLastAnimation] = useState<string | null>(null);
  const arriving = receivedId !== lastAnimation ? receivedId : null;

  useEffect(() => {
    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(() => setToday(new Date()), Math.max(0, +midnight - Date.now()));
    return () => clearTimeout(timer);
  }, [today]);

  useEffect(() => {
    if (!receivedId) return;
    const timer = window.setTimeout(() => setLastAnimation(receivedId), 1500);
    return () => clearTimeout(timer);
  }, [receivedId]);

  return (
    <NavLink to="/agenda" className="workshop-calendar" aria-label="Abrir agenda" aria-haspopup="dialog">
      <span className="workshop-calendar-sheet" aria-hidden="true">
        <span className="workshop-calendar-month">{monthFormat.format(today).replace(".", "")}</span>
        <strong>{today.getDate()}</strong>
        {arriving && (
          <span key={arriving} className="workshop-calendar-package">
            <Package size={16} />
          </span>
        )}
      </span>
      <span className="min-w-0 text-left">
        <strong className="block text-sm leading-tight text-navy">Agenda</strong>
        <span className="block truncate text-[11px] text-muted-foreground">
          {arriving ? "Pedido recebido" : dayFormat.format(today)}
        </span>
      </span>
      <ChevronDown size={14} aria-hidden="true" className="text-muted-foreground" />
      <span className="sr-only" role="status">
        {arriving ? "Novo pedido recebido." : ""}
      </span>
    </NavLink>
  );
}
