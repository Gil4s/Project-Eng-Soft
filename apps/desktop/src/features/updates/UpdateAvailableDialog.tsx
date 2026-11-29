import { ArrowRight, Download } from "lucide-react";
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
import { useUpdates } from "./updateContext";

export interface UpdateAvailableDialogProps {
  authenticated: boolean;
}

/**
 * Aviso proprietário de nova versão disponível ao abrir o CosturaOS:
 * mostra a versão atual -> nova, as novidades da release e permite baixar agora ou deixar para depois.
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
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) dismissPrompt(nova.version);
      }}
    >
      <DialogContent className="sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>Nova versão disponível</DialogTitle>
          <DialogDescription>
            Uma atualização assinada do CosturaOS está pronta para download.
          </DialogDescription>
        </DialogHeader>

        <BrandBanner kicker="Atualização disponível" badge={`v${nova.version}`} />

        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-ink">
            <span className="font-mono text-muted-foreground">v{version}</span>
            <ArrowRight className="size-3.5 text-green-text" aria-hidden="true" />
            <span className="font-mono font-semibold text-navy">v{nova.version}</span>
            <span className="text-muted-foreground">
              · O download roda em segundo plano; ao instalar, o app reinicia sozinho.
            </span>
          </div>

          {nova.notes && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold tracking-wide text-navy uppercase">
                Novidades desta versão
              </p>
              <div className="max-h-56 overflow-y-auto rounded-lg border border-border bg-card p-3 text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {nova.notes}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => dismissPrompt(nova.version)}>
            Depois
          </Button>
          <Button type="button" onClick={handleDownloadNow}>
            <Download className="size-4" aria-hidden="true" />
            Baixar agora
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
