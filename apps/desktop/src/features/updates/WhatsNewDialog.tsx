import { useState } from "react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import {
  getRecentReleaseNotes,
  markWhatsNewAsSeen,
  parseReleaseNotes,
  readLastSeenWhatsNew,
  shouldShowWhatsNew,
} from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import { SynthesizedUpdateCard } from "./SynthesizedUpdateCard";
import { ReleaseHistory, ReleaseNotesContent } from "./ReleaseNotesContent";
import { useUpdates } from "./updateContext";

export interface WhatsNewDialogProps {
  version: string;
  authenticated: boolean;
  /** Embutido para testes unitários; padrão lê docs/release/NOVIDADES.md. */
  markdown?: string;
}

/**
 * Card sintetizado de novidades pós-atualização:
 * exibido uma única vez após instalar uma versão nova (ou quando reaberto em "Atualizações e sobre").
 */
export function WhatsNewDialog({
  version,
  authenticated,
  markdown = novidadesMarkdown,
}: WhatsNewDialogProps) {
  const { state, panelOpen, whatsNewPreviewOpen, closeWhatsNewPreview } = useUpdates();
  const [notes] = useState(() => parseReleaseNotes(markdown, version));
  const [dismissed, setDismissed] = useState(false);

  const autoOpen =
    !dismissed &&
    !panelOpen &&
    state.kind !== "available" &&
    notes !== null &&
    shouldShowWhatsNew({
      lastSeenVersion: readLastSeenWhatsNew(),
      currentVersion: version,
      authenticated,
    });

  const open = (autoOpen || whatsNewPreviewOpen) && notes !== null;
  if (!open || !notes) return null;

  const priorVersions = getRecentReleaseNotes(markdown, version, 4).slice(1);

  function handleClose() {
    markWhatsNewAsSeen(version);
    setDismissed(true);
    if (whatsNewPreviewOpen) closeWhatsNewPreview();
  }

  return (
    <SynthesizedUpdateCard
      kicker="O CosturaOS foi atualizado"
      title={`Novidades da versão ${notes.version}`}
      singleVersion={notes.version}
      waves
      onClose={handleClose}
      history={
        priorVersions.length > 0 ? (
          <ReleaseHistory releases={priorVersions} installedVersion={version} />
        ) : undefined
      }
      actionsAlign="end"
      actions={
        <Button type="button" onClick={handleClose}>
          Entendi
        </Button>
      }
    >
      <ReleaseNotesContent notes={notes} />
    </SynthesizedUpdateCard>
  );
}
