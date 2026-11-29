import {
  Check,
  CheckCircle2,
  Circle,
  CircleDot,
  Download,
  LoaderCircle,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import {
  calculateProgressPercent,
  formatMegabytes,
  resolveUpdateSteps,
  type UpdateStepStatus,
} from "@/application/appUpdates";
import { getRecentReleaseNotes, summarizeReleaseItem } from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { BrandBanner } from "./BrandBanner";
import { useUpdates } from "./updateContext";

const STEP_LABELS: ReadonlyArray<Record<UpdateStepStatus, string>> = [
  { done: "Download concluído", active: "Baixando pacote", idle: "Download" },
  { done: "Assinatura verificada", active: "Verificando assinatura", idle: "Assinatura" },
  { done: "Instalada", active: "Instalando atualização", idle: "Instalação" },
];

/**
 * Painel proprietário "Atualizações e sobre" do CosturaOS:
 * status do canal, verificação manual, progresso por etapas (Download -> Assinatura -> Instalação),
 * notas da atualização pendente e linha do tempo das últimas versões embutida offline.
 */
export function UpdatesAndAboutDialog() {
  const { version, state, panelOpen, closePanel, checkNow, downloadNow, installNow } = useUpdates();

  const recentVersions = getRecentReleaseNotes(novidadesMarkdown, version, 3);
  const steps = resolveUpdateSteps(state);
  const busy = state.kind === "checking" || state.kind === "downloading" || state.kind === "installing";

  const progressPercent =
    state.kind === "downloading"
      ? calculateProgressPercent(state.downloadedBytes, state.totalBytes)
      : state.kind === "ready_to_install"
        ? 100
        : null;

  const showProgressBlock =
    state.kind === "downloading" || state.kind === "ready_to_install" || state.kind === "installing";

  const pendingNotes =
    state.kind === "available" ||
    state.kind === "downloading" ||
    state.kind === "ready_to_install" ||
    state.kind === "installing"
      ? state.update.notes
      : null;

  let statusTitle = "Pronto para verificar atualizações";
  let statusDetail =
    "O aplicativo confere novas versões assinadas ao iniciar e permite atualizar sem perder seu trabalho.";

  if (state.kind === "unconfigured") {
    statusTitle = "Atualização automática inativa neste ambiente";
    statusDetail =
      "No modo web ou de desenvolvimento, as atualizações automáticas ficam desativadas. No aplicativo instalado no Windows, novas versões chegam sozinhas.";
  } else if (state.kind === "checking") {
    statusTitle = "Procurando nova versão…";
    statusDetail = "Consultando o canal oficial de releases do CosturaOS.";
  } else if (state.kind === "up_to_date") {
    statusTitle = "Você está na versão mais recente";
    statusDetail = `O CosturaOS v${version} já está atualizado.`;
  } else if (state.kind === "available") {
    statusTitle = `Versão ${state.update.version} disponível`;
    statusDetail = "Baixe a atualização em segundo plano e instale quando terminar o atendimento.";
  } else if (state.kind === "downloading") {
    const sizeText =
      state.totalBytes !== null
        ? `${formatMegabytes(state.downloadedBytes)} de ${formatMegabytes(state.totalBytes)}`
        : formatMegabytes(state.downloadedBytes);
    statusTitle = `Baixando CosturaOS v${state.update.version}…`;
    statusDetail = `Transferência em andamento (${sizeText}). A assinatura digital será validada automaticamente.`;
  } else if (state.kind === "ready_to_install") {
    statusTitle = `CosturaOS v${state.update.version} pronto para instalar`;
    statusDetail =
      "Download e assinatura digital conferidos. Clique em Instalar para aplicar e reabrir o aplicativo.";
  } else if (state.kind === "installing") {
    statusTitle = `Instalando CosturaOS v${state.update.version}…`;
    statusDetail = "O aplicativo vai fechar e reabrir sozinho em alguns instantes.";
  } else if (state.kind === "error") {
    statusTitle = state.isNetwork ? "Sem conexão com o canal" : "Não foi possível atualizar agora";
    statusDetail = state.message;
  }

  return (
    <Dialog
      open={panelOpen}
      onOpenChange={(open) => {
        if (!open && state.kind !== "installing") closePanel();
      }}
    >
      <DialogContent className="sm:max-w-xl" showCloseButton={state.kind !== "installing"}>
        <DialogHeader>
          <DialogTitle>Atualizações e sobre</DialogTitle>
          <DialogDescription>
            Status do canal de atualizações assinadas e histórico recente do CosturaOS.
          </DialogDescription>
        </DialogHeader>

        <BrandBanner kicker="Aplicativo de balcão" badge={`v${version}`} />

        {/* Status atual e progresso */}
        <section
          aria-labelledby="status-atualizacao-titulo"
          className="space-y-3 rounded-xl border border-border bg-card p-4"
        >
          <div className="flex items-start gap-2.5">
            {busy ? (
              <LoaderCircle
                className="mt-0.5 size-4 shrink-0 animate-spin text-navy motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : state.kind === "up_to_date" || state.kind === "ready_to_install" ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-text" aria-hidden="true" />
            ) : state.kind === "error" ? (
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden="true" />
            ) : (
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden="true" />
            )}
            <div className="min-w-0 space-y-0.5">
              <h3 id="status-atualizacao-titulo" className="text-sm font-semibold text-navy">
                {statusTitle}
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{statusDetail}</p>
            </div>
          </div>

          {showProgressBlock && (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                <span>Progresso</span>
                <span className="font-mono text-navy tabular-nums">
                  {state.kind === "installing"
                    ? "Aplicando…"
                    : progressPercent !== null
                      ? `${progressPercent}%`
                      : "Baixando…"}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Progresso da atualização"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent ?? undefined}
                className="h-2 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-200",
                    state.kind === "ready_to_install" ? "bg-green-text" : "bg-navy",
                    progressPercent === null && "w-1/3 animate-pulse",
                  )}
                  style={progressPercent !== null ? { width: `${progressPercent}%` } : undefined}
                />
              </div>
              <ol className="grid grid-cols-3 gap-2 pt-0.5 text-[11px]">
                {steps.map((stepStatus, idx) => {
                  const Icon = stepStatus === "done" ? Check : stepStatus === "active" ? CircleDot : Circle;
                  return (
                    <li
                      key={idx}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md border px-2 py-1",
                        stepStatus === "done" && "border-green/40 bg-accent/60 font-medium text-green-text",
                        stepStatus === "active" && "border-navy/30 bg-secondary font-medium text-navy",
                        stepStatus === "idle" && "border-border bg-muted/40 text-muted-foreground",
                      )}
                    >
                      <Icon className="size-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{STEP_LABELS[idx][stepStatus]}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          {pendingNotes && (
            <div className="space-y-1 border-t border-border pt-2.5">
              <p className="text-xs font-semibold text-navy">Novidades da atualização</p>
              <p className="max-h-36 overflow-y-auto text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {pendingNotes}
              </p>
            </div>
          )}
        </section>

        {/* Linha do tempo das últimas versões (funciona offline via NOVIDADES.md embutido) */}
        {recentVersions.length > 0 && (
          <section aria-labelledby="historico-versoes-titulo" className="space-y-2">
            <h3
              id="historico-versoes-titulo"
              className="text-xs font-semibold tracking-wide text-navy uppercase"
            >
              O que mudou nas últimas versões
            </h3>
            <ol className="max-h-48 space-y-3 overflow-y-auto rounded-xl border border-border bg-muted/25 p-3.5">
              {recentVersions.map((entry, idx) => {
                const isCurrent = entry.version === version;
                const isLast = idx === recentVersions.length - 1;
                return (
                  <li key={entry.version} className="relative grid grid-cols-[14px_minmax(0,1fr)] gap-x-3">
                    <span aria-hidden="true" className="relative flex justify-center">
                      <span
                        className={cn(
                          "relative z-10 mt-1 size-2.5 rounded-full",
                          isCurrent ? "bg-green-text ring-4 ring-green/30" : "border-2 border-border bg-card",
                        )}
                      />
                      {!isLast && <span className="absolute top-4 -bottom-3 w-px bg-border" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-navy tabular-nums">
                          v{entry.version}
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-green-text">
                            Versão instalada
                          </span>
                        )}
                      </div>
                      {entry.intro[0] && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{entry.intro[0]}</p>
                      )}
                      {entry.items.length > 0 && (
                        <ul className="mt-1 space-y-0.5 text-xs text-ink/90">
                          {entry.items.slice(0, 4).map((item) => (
                            <li key={item} className="flex gap-1.5">
                              <span
                                aria-hidden="true"
                                className="mt-1.5 size-1 shrink-0 rounded-full bg-navy/50"
                              />
                              <span>{summarizeReleaseItem(item)}</span>
                            </li>
                          ))}
                          {entry.items.length > 4 && (
                            <li className="pl-2.5 text-[11px] text-muted-foreground">
                              e mais {entry.items.length - 4} melhorias
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        <DialogFooter className="items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Instalado: <span className="font-mono font-semibold text-navy">v{version}</span> · Assinatura
            Ed25519
          </p>

          <div className="flex items-center gap-2">
            {state.kind === "available" ? (
              <Button type="button" onClick={() => void downloadNow()}>
                <Download className="size-4" aria-hidden="true" />
                Baixar v{state.update.version}
              </Button>
            ) : state.kind === "ready_to_install" ? (
              <Button type="button" onClick={() => void installNow()}>
                <RotateCw className="size-4" aria-hidden="true" />
                Instalar e reiniciar
              </Button>
            ) : state.kind === "error" && state.update ? (
              <Button type="button" onClick={() => void downloadNow()}>
                <Download className="size-4" aria-hidden="true" />
                Tentar baixar novamente
              </Button>
            ) : state.kind !== "unconfigured" ? (
              <Button type="button" disabled={busy} onClick={() => void checkNow()}>
                <RefreshCw
                  className={cn("size-4", busy && "animate-spin motion-reduce:animate-none")}
                  aria-hidden="true"
                />
                {busy ? "Aguarde…" : "Verificar agora"}
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={closePanel}>
                Fechar
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
