import { Sparkles } from "lucide-react";
import { useState } from "react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import {
  markWhatsNewAsSeen,
  parseReleaseNotes,
  readLastSeenWhatsNew,
  shouldShowWhatsNew,
} from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BrandBanner } from "./BrandBanner";

export interface WhatsNewDialogProps {
  version: string;
  authenticated: boolean;
  /** Embutido para testes unitários; padrão lê docs/release/NOVIDADES.md. */
  markdown?: string;
}

/**
 * Modal exibido uma única vez após uma atualização instalada, destacando as novidades da versão.
 * Funciona sem internet por embutir `docs/release/NOVIDADES.md` no bundle.
 */
export function WhatsNewDialog({
  version,
  authenticated,
  markdown = novidadesMarkdown,
}: WhatsNewDialogProps) {
  const [notes] = useState(() => parseReleaseNotes(markdown, version));
  const [dismissed, setDismissed] = useState(false);

  const open =
    !dismissed &&
    notes !== null &&
    shouldShowWhatsNew({
      lastSeenVersion: readLastSeenWhatsNew(),
      currentVersion: version,
      authenticated,
    });

  if (!open || !notes) return null;

  function handleClose() {
    markWhatsNewAsSeen(version);
    setDismissed(true);
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-green-text" aria-hidden="true" />
            Novidades da versão {notes.version}
          </DialogTitle>
          <DialogDescription>
            O CosturaOS foi atualizado com melhorias para o atendimento na oficina.
          </DialogDescription>
        </DialogHeader>

        <BrandBanner kicker="CosturaOS atualizado" badge={`v${notes.version}`} />

        <div className="space-y-3 text-sm">
          {notes.intro.map((paragraph) => (
            <p key={paragraph} className="leading-relaxed text-ink">
              {paragraph}
            </p>
          ))}

          {notes.items.length > 0 && (
            <div className="space-y-1.5">
              {notes.listTitle && (
                <p className="text-xs font-semibold tracking-wide text-navy uppercase">{notes.listTitle}</p>
              )}
              <ul className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3 text-xs leading-relaxed text-muted-foreground">
                {notes.items.map((item) => {
                  const splitIdx = item.indexOf(":");
                  const hasLabel = splitIdx >= 4 && splitIdx <= 48;
                  return (
                    <li key={item} className="flex gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-green-text"
                      />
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

        <DialogFooter>
          <Button type="button" onClick={handleClose}>
            Entendi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
