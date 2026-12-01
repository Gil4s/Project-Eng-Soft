import { Download } from "lucide-react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import { getRecentReleaseNotes, parseReleaseNotes } from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import { SynthesizedUpdateCard } from "./SynthesizedUpdateCard";
import { ReleaseHistory, ReleaseNotesContent } from "./ReleaseNotesContent";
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
  const notes = parseReleaseNotes(`# ${nova.version}\n\n${nova.notes ?? ""}`, nova.version);
  const priorVersions = parseReleaseNotes(novidadesMarkdown, version)
    ? getRecentReleaseNotes(novidadesMarkdown, version)
    : [];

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
      history={
        priorVersions.length > 0 ? (
          <ReleaseHistory releases={priorVersions} installedVersion={version} />
        ) : undefined
      }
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
      <p className="text-sm leading-relaxed text-muted-foreground">
        Quer baixar a atualização agora? Você pode continuar o atendimento durante o download e escolher
        quando reiniciar.
      </p>

      {notes && (
        <section className="mt-5 space-y-3" aria-label="Novidades da versão">
          <h3 className="text-base font-semibold text-navy">Novidades da versão {notes.version}</h3>
          <ReleaseNotesContent notes={notes} />
        </section>
      )}
    </SynthesizedUpdateCard>
  );
}
