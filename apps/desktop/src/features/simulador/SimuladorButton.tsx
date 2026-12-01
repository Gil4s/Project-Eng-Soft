import { FlaskConical } from "lucide-react";
import { useState } from "react";
import { SimuladorDialog } from "./SimuladorDialog";

// Botão temporário na barra da janela (Windows) e no cabeçalho web.
export function SimuladorButton() {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        title="Montar um cenário pronto de demonstração"
        onClick={() => setAberto(true)}
        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md bg-amber-300/15 px-2.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/45 transition-colors hover:bg-amber-300/25 focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:outline-none active:scale-[0.98]"
      >
        <FlaskConical className="size-3.5" aria-hidden="true" />
        Simulador
      </button>
      {aberto && <SimuladorDialog onFechar={() => setAberto(false)} />}
    </>
  );
}
