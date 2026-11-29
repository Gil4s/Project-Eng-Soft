import { useState } from "react";
import type { DecisaoCliente as Decisao } from "../orcamento.model";

interface DecisaoClienteProps {
  bloqueada: boolean;
  registrando: boolean;
  onDecidir: (decisao: Decisao) => void;
}

// CSU06, passo 5: o atendente registra o que o cliente decidiu, pelo WhatsApp ou no balcão.
// A recusa pede confirmação porque tira a OS do conserto (vai para Recusada e aguarda a retirada).
export function DecisaoCliente({ bloqueada, registrando, onDecidir }: DecisaoClienteProps) {
  const [confirmandoRecusa, setConfirmandoRecusa] = useState(false);
  const desabilitado = bloqueada || registrando;

  return (
    <section
      aria-labelledby="decisao-titulo"
      className="flex flex-col gap-3 rounded-md border border-ink/10 p-4"
    >
      <h2 id="decisao-titulo" className="font-semibold text-navy">
        Decisão do cliente
      </h2>
      {bloqueada && (
        <p className="text-sm text-amber-800">Salve as alterações antes de registrar a decisão.</p>
      )}

      {confirmandoRecusa ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirmar recusa">
          <p className="text-sm">A OS vai para Recusada e aguarda a retirada, sem garantia. Confirma?</p>
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onDecidir("recusado")}
            className="rounded bg-red-700 px-3 py-1.5 text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
          >
            Confirmar recusa
          </button>
          <button
            type="button"
            onClick={() => setConfirmandoRecusa(false)}
            className="rounded border border-ink/20 px-3 py-1.5 hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Voltar
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => onDecidir("aprovado")}
            className="rounded bg-green-text px-3 py-1.5 text-white hover:bg-green-text/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-text disabled:opacity-50"
          >
            Cliente aprovou
          </button>
          <button
            type="button"
            disabled={desabilitado}
            onClick={() => setConfirmandoRecusa(true)}
            className="rounded border border-red-300 px-3 py-1.5 text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
          >
            Cliente recusou
          </button>
        </div>
      )}
    </section>
  );
}
