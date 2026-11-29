import { useEffect, useState } from "react";

export interface FormattedClock {
  date: string;
  time: string;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** Formata data curta (DD/MM) e hora local (HH:mm) para exibição compacta na barra da janela. */
export function formatWindowClock(now: Date): FormattedClock {
  return {
    date: `${pad2(now.getDate())}/${pad2(now.getMonth() + 1)}`,
    time: `${pad2(now.getHours())}:${pad2(now.getMinutes())}`,
  };
}

/** Calcula quantos milissegundos faltam para a virada do próximo minuto. */
export function msUntilNextMinute(now: Date): number {
  const remaining = 60_000 - (now.getSeconds() * 1_000 + now.getMilliseconds());
  return remaining > 0 ? remaining : 60_000;
}

/** Relógio local que atualiza exatamente na virada do minuto sem re-renders a cada segundo. */
export function useWindowClock(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      setNow(new Date());
      intervalId = window.setInterval(() => {
        setNow(new Date());
      }, 60_000);
    }, msUntilNextMinute(new Date()));

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, []);

  return now;
}
