import { useState } from "react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import {
  markWhatsNewAsSeen,
  parseReleaseNotes,
  readLastSeenWhatsNew,
  shouldShowWhatsNew,
} from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import { SynthesizedUpdateCard } from "./SynthesizedUpdateCard";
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
      actionsAlign="end"
      actions={
        <Button type="button" onClick={handleClose}>
          Entendi
        </Button>
      }
    >
      <div className="space-y-3 text-sm">
        {notes.intro.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-slate-700">
            {paragraph}
          </p>
        ))}

        {notes.items.length > 0 && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-[#f8fafc] p-4">
            {notes.listTitle && (
              <p className="text-xs font-bold tracking-wide text-navy uppercase">{notes.listTitle}</p>
            )}
            <ul className="space-y-2 text-[13px] leading-relaxed text-slate-600">
              {notes.items.map((item) => {
                const splitIdx = item.indexOf(":");
                const hasLabel = splitIdx >= 4 && splitIdx <= 48;
                return (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-green-text" />
                    <span>
                      {hasLabel ? (
                        <>
                          <strong className="font-semibold text-ink">{item.slice(0, splitIdx + 1)}</strong>
                          {item.slice(splitIdx + 1)}
                        </>
                      ) : (
                        item
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </SynthesizedUpdateCard>
  );
}
