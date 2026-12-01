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
import { getRecentReleaseNotes, parseReleaseNotes } from "@/application/releaseNotes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SynthesizedUpdateCard, SynthesizedUpdateProgress } from "./SynthesizedUpdateCard";
import { ReleaseHistory, ReleaseNotesContent } from "./ReleaseNotesContent";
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

  const installedNotes = parseReleaseNotes(novidadesMarkdown, version);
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

  const displayedNotes = pendingUpdate
    ? parseReleaseNotes(`# ${pendingUpdate.version}\n\n${pendingUpdate.notes ?? ""}`, pendingUpdate.version)
    : installedNotes;
  const priorVersions = installedNotes
    ? getRecentReleaseNotes(novidadesMarkdown, version, 4)
        .filter((entry) => entry.version !== displayedNotes?.version)
        .slice(0, 3)
    : [];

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
      history={
        priorVersions.length > 0 ? (
          <ReleaseHistory releases={priorVersions} installedVersion={version} />
        ) : undefined
      }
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
            {installedNotes && state.kind !== "installing" && (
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

      {displayedNotes && (
        <section className="mt-5 space-y-3" aria-label="Novidades da versão">
          <h3 className="text-base font-semibold text-navy">Novidades da versão {displayedNotes.version}</h3>
          <ReleaseNotesContent notes={displayedNotes} />
        </section>
      )}
    </SynthesizedUpdateCard>
  );
}
