import { useState } from "react";
import { Button } from "@/components/ui/button";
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
      className="flex flex-col gap-3 rounded-xl border border-border bg-paper p-4"
    >
      <h2 id="decisao-titulo" className="text-sm font-semibold text-navy">
        Decisão do cliente
      </h2>
      {bloqueada && (
        <p className="text-xs font-medium text-amber-800">
          Salve as alterações antes de registrar a decisão.
        </p>
      )}

      {confirmandoRecusa ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirmar recusa">
          <p className="w-full text-sm text-ink">
            A OS vai para Recusada e aguarda a retirada, sem garantia. Confirma?
          </p>
          <Button
            type="button"
            disabled={desabilitado}
            onClick={() => onDecidir("recusado")}
            className="bg-red-700 text-white hover:bg-red-800"
          >
            Confirmar recusa
          </Button>
          <Button type="button" variant="outline" onClick={() => setConfirmandoRecusa(false)}>
            Voltar
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={desabilitado}
            onClick={() => onDecidir("aprovado")}
            className="bg-green-text text-paper hover:bg-green-text/90"
          >
            Cliente aprovou
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={desabilitado}
            onClick={() => setConfirmandoRecusa(true)}
          >
            Cliente recusou
          </Button>
        </div>
      )}
    </section>
  );
}
