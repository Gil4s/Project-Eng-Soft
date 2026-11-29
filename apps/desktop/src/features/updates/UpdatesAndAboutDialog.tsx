import {
  CheckCircle2,
  Download,
  LoaderCircle,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import novidadesMarkdown from "../../../../../docs/release/NOVIDADES.md?raw";
import { calculateProgressPercent, formatMegabytes, resolveUpdateSteps } from "@/application/appUpdates";
import { getRecentReleaseNotes, parseReleaseNotes, summarizeReleaseItem } from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SynthesizedUpdateCard, SynthesizedUpdateProgress } from "./SynthesizedUpdateCard";
import { useUpdates } from "./updateContext";

/**
 * Painel sintetizado "Atualizações e sobre" do CosturaOS:
 * status do canal, verificação manual, barra de progresso em 3 etapas (Download -> Assinatura -> Instalação),
 * histórico offline das últimas 3 versões e atalho para rever o card de novidades da versão atual.
 */
export function UpdatesAndAboutDialog() {
  const { version, state, panelOpen, closePanel, openWhatsNewPreview, checkNow, downloadNow, installNow } =
    useUpdates();

  if (!panelOpen) return null;

  const recentVersions = getRecentReleaseNotes(novidadesMarkdown, version, 3);
  const hasCurrentNotes = parseReleaseNotes(novidadesMarkdown, version) !== null;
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

  const pendingUpdate =
    state.kind === "available" ||
    state.kind === "downloading" ||
    state.kind === "ready_to_install" ||
    state.kind === "installing"
      ? state.update
      : null;

  let statusTitle = "Pronto para verificar atualizações";
  let statusDetail =
    "O aplicativo verifica versões assinadas automaticamente ao iniciar e permite instalar sem perder o atendimento.";

  if (state.kind === "unconfigured") {
    statusTitle = "Canal automático inativo neste modo";
    statusDetail =
      "No navegador ou modo de desenvolvimento, as atualizações automáticas ficam desligadas. No app Windows instalado, chegam sozinhas.";
  } else if (state.kind === "checking") {
    statusTitle = "Procurando nova versão…";
    statusDetail = "Consultando o canal oficial de releases do CosturaOS.";
  } else if (state.kind === "up_to_date") {
    statusTitle = "Você está na versão mais recente";
    statusDetail = `O CosturaOS v${version} já está atualizado e verificado.`;
  } else if (state.kind === "available") {
    statusTitle = `Versão ${state.update.version} disponível`;
    statusDetail = "Baixe em segundo plano e instale quando terminar o atendimento.";
  } else if (state.kind === "downloading") {
    const sizeText =
      state.totalBytes !== null
        ? `${formatMegabytes(state.downloadedBytes)} de ${formatMegabytes(state.totalBytes)}`
        : formatMegabytes(state.downloadedBytes);
    statusTitle = `Baixando versão ${state.update.version}…`;
    statusDetail = `Transferência em andamento (${sizeText}). A assinatura Ed25519 será conferida ao concluir.`;
  } else if (state.kind === "ready_to_install") {
    statusTitle = `Versão ${state.update.version} pronta para instalar`;
    statusDetail = "Download e assinatura conferidos. Clique em Instalar para reiniciar já atualizado.";
  } else if (state.kind === "installing") {
    statusTitle = `Instalando versão ${state.update.version}…`;
    statusDetail = "O CosturaOS vai fechar e reabrir automaticamente em instantes.";
  } else if (state.kind === "error") {
    statusTitle = state.isNetwork ? "Sem conexão com o canal" : "Não foi possível atualizar agora";
    statusDetail = state.message;
  }

  const progressLabel =
    state.kind === "downloading"
      ? "Baixando pacote assinado…"
      : state.kind === "ready_to_install"
        ? "Pacote conferido e pronto"
        : "Aplicando atualização…";

  const progressValue =
    state.kind === "downloading"
      ? progressPercent !== null
        ? `${progressPercent}%`
        : formatMegabytes(state.downloadedBytes)
      : state.kind === "ready_to_install"
        ? "100%"
        : undefined;

  return (
    <SynthesizedUpdateCard
      kicker="Atualizações e sobre"
      title={statusTitle}
      fromVersion={pendingUpdate ? version : null}
      toVersion={pendingUpdate ? pendingUpdate.version : null}
      singleVersion={pendingUpdate ? null : version}
      waves={state.kind === "ready_to_install" || state.kind === "up_to_date"}
      dismissible={state.kind !== "installing"}
      onClose={closePanel}
      progress={
        showProgressBlock ? (
          <SynthesizedUpdateProgress
            label={progressLabel}
            value={progressValue}
            percent={state.kind === "installing" ? null : progressPercent}
            tone={state.kind === "ready_to_install" ? "done" : "brand"}
            steps={steps}
          />
        ) : undefined
      }
      actionsAlign="between"
      actions={
        <>
          <div className="flex items-center gap-2">
            {hasCurrentNotes && state.kind !== "installing" && (
              <Button type="button" variant="outline" size="sm" onClick={openWhatsNewPreview}>
                <Sparkles className="size-3.5 text-green-text" aria-hidden="true" />
                Novidades da v{version}
              </Button>
            )}
          </div>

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
              <Button type="button" onClick={closePanel}>
                Fechar
              </Button>
            )}
          </div>
        </>
      }
    >
      {/* Resumo do status atual */}
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5 text-xs leading-relaxed text-slate-600">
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
        <p>{statusDetail}</p>
      </div>

      {pendingUpdate?.notes && (
        <div className="mt-4 space-y-1.5">
          <p className="text-xs font-bold tracking-wide text-navy uppercase">
            Novidades da v{pendingUpdate.version}
          </p>
          <p className="rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed whitespace-pre-wrap text-slate-600">
            {pendingUpdate.notes}
          </p>
        </div>
      )}

      {/* Linha do tempo offline das últimas versões */}
      {recentVersions.length > 0 && (
        <section aria-labelledby="historico-versoes-titulo" className="mt-4 space-y-2">
          <h3 id="historico-versoes-titulo" className="text-xs font-bold tracking-wide text-navy uppercase">
            O que mudou nas últimas versões
          </h3>
          <ol className="space-y-3 rounded-xl border border-slate-200 bg-[#f8fafc] p-3.5">
            {recentVersions.map((entry, idx) => {
              const isCurrent = entry.version === version;
              const isLast = idx === recentVersions.length - 1;
              return (
                <li key={entry.version} className="relative grid grid-cols-[14px_minmax(0,1fr)] gap-x-3">
                  <span aria-hidden="true" className="relative flex justify-center">
                    <span
                      className={cn(
                        "relative z-10 mt-1 size-2.5 rounded-full",
                        isCurrent
                          ? "bg-green-text ring-4 ring-green/30"
                          : "border-2 border-slate-300 bg-white",
                      )}
                    />
                    {!isLast && <span className="absolute top-4 -bottom-3 w-px bg-slate-200" />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-navy tabular-nums">
                        v{entry.version}
                      </span>
                      {isCurrent && (
                        <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-green-text">
                          Versão instalada
                        </span>
                      )}
                    </div>
                    {entry.intro[0] && <p className="mt-0.5 text-xs text-slate-600">{entry.intro[0]}</p>}
                    {entry.items.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs text-slate-700">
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
                          <li className="pl-2.5 text-[11px] text-slate-500">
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
    </SynthesizedUpdateCard>
  );
}
