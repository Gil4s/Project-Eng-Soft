import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SynthesizedUpdateCard } from "./SynthesizedUpdateCard";
import { useUpdates } from "./updateContext";

export interface UpdateAvailableDialogProps {
  authenticated: boolean;
}

/**
 * Aviso sintetizado de nova versão disponível ao abrir o CosturaOS:
 * mostra vAtual -> vNova, as novidades da release e permite baixar agora ou deixar para depois.
 */
export function UpdateAvailableDialog({ authenticated }: UpdateAvailableDialogProps) {
  const { version, state, panelOpen, promptDismissedVersion, dismissPrompt, openPanel, downloadNow } =
    useUpdates();

  if (
    !authenticated ||
    panelOpen ||
    state.kind !== "available" ||
    promptDismissedVersion === state.update.version
  ) {
    return null;
  }

  const nova = state.update;

  function handleDownloadNow() {
    dismissPrompt(nova.version);
    openPanel();
    void downloadNow();
  }

  return (
    <SynthesizedUpdateCard
      kicker="Atualização disponível"
      title={`Nova versão ${nova.version} pronta`}
      fromVersion={version}
      toVersion={nova.version}
      waves
      onClose={() => dismissPrompt(nova.version)}
      actionsAlign="between"
      actions={
        <>
          <Button type="button" variant="outline" onClick={() => dismissPrompt(nova.version)}>
            Depois
          </Button>
          <Button type="button" onClick={handleDownloadNow}>
            <Download className="size-4" aria-hidden="true" />
            Baixar agora
          </Button>
        </>
      }
    >
      <p className="text-center text-sm leading-relaxed text-muted-foreground">
        Baixar não interrompe o atendimento no balcão. Quando o download e a verificação da assinatura
        terminarem, você escolhe a hora de reiniciar.
      </p>

      {nova.notes && (
        <div className="mt-4 space-y-1.5">
          <p className="text-xs font-bold tracking-wide text-navy uppercase">Novidades desta versão</p>
          <div className="rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 text-xs leading-relaxed whitespace-pre-wrap text-slate-600">
            {nova.notes}
          </div>
        </div>
      )}
    </SynthesizedUpdateCard>
  );
}
