import { useSearchParams } from "react-router";
import { AbrirServicoForm } from "./components/AbrirServicoForm";
import type { OrdemAbertaResumo } from "./ordens.gateway";

export interface OrdensPageProps {
  onAbrirWhatsApp?: (url: string) => Promise<void> | void;
  onImprimirEtiqueta?: (resumo: OrdemAbertaResumo) => Promise<void> | void;
}

// Rota direta /ordens mantida por compatibilidade; reutiliza o mesmo formulário do modal Abrir Serviço.
export function OrdensPage({ onAbrirWhatsApp, onImprimirEtiqueta }: OrdensPageProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <AbrirServicoForm
        clienteIdInicial={searchParams.get("clienteId") ?? ""}
        equipamentoIdInicial={searchParams.get("equipamentoId") ?? ""}
        previsaoDiaInicial={searchParams.get("dia") ?? ""}
        onResetExtras={() => setSearchParams({}, { replace: true })}
        onAbrirWhatsApp={onAbrirWhatsApp}
        onImprimirEtiqueta={onImprimirEtiqueta}
      />
    </div>
  );
}
