// Máquina de estados pura para verificação, download, assinatura e instalação de atualizações.

export interface AvailableUpdate {
  version: string;
  notes: string | null;
  date: string | null;
}

export type UpdateState =
  | { kind: "idle" }
  | { kind: "unconfigured" }
  | { kind: "checking" }
  | { kind: "up_to_date"; checkedAt: string }
  | { kind: "available"; update: AvailableUpdate }
  | {
      kind: "downloading";
      update: AvailableUpdate;
      downloadedBytes: number;
      totalBytes: number | null;
    }
  | { kind: "ready_to_install"; update: AvailableUpdate }
  | { kind: "installing"; update: AvailableUpdate }
  | { kind: "error"; message: string; isNetwork: boolean; update: AvailableUpdate | null };

export type UpdateStepStatus = "idle" | "active" | "done";

export interface UpdateProvider {
  isChannelConfigured(): Promise<boolean>;
  check(): Promise<AvailableUpdate | null>;
  download(onProgress: (downloadedBytes: number, totalBytes: number | null) => void): Promise<void>;
  install(): Promise<void>;
}

export class UpdateNetworkError extends Error {
  constructor(message = "Sem conexão com o servidor de atualizações.") {
    super(message);
    this.name = "UpdateNetworkError";
  }
}

export interface PendingInstallMarker {
  previousVersion: string;
  targetVersion: string;
  startedAt: number;
}

export type PostUpdateNotice =
  | { kind: "none" }
  | { kind: "updated"; version: string }
  | { kind: "interrupted"; currentVersion: string; targetVersion: string };

export const PENDING_INSTALL_KEY = "costuraos:atualizacao_em_curso";
const MAX_MARKER_AGE_MS = 24 * 60 * 60 * 1_000;

export function calculateProgressPercent(downloadedBytes: number, totalBytes: number | null): number | null {
  if (totalBytes === null || totalBytes <= 0) return null;
  const pct = Math.round((downloadedBytes / totalBytes) * 100);
  return Math.max(0, Math.min(100, pct));
}

export function formatMegabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1).replace(".", ",")} MB`;
}

/** Retorna o estado das 3 etapas exibidas na tela de atualização: Download, Assinatura e Instalação. */
export function resolveUpdateSteps(
  state: UpdateState,
): readonly [UpdateStepStatus, UpdateStepStatus, UpdateStepStatus] {
  switch (state.kind) {
    case "downloading":
      return ["active", "idle", "idle"];
    case "ready_to_install":
      return ["done", "done", "idle"];
    case "installing":
      return ["done", "done", "active"];
    default:
      return ["idle", "idle", "idle"];
  }
}

/** Avalia na abertura se houve uma instalação recém-concluída ou interrompida na execução anterior. */
export function resolvePostUpdateNotice(params: {
  marker: PendingInstallMarker | null;
  currentVersion: string;
  now: number;
}): PostUpdateNotice {
  const { marker, currentVersion, now } = params;
  if (!marker) return { kind: "none" };
  if (now - marker.startedAt > MAX_MARKER_AGE_MS) return { kind: "none" };
  if (currentVersion === marker.targetVersion) {
    return { kind: "updated", version: currentVersion };
  }
  if (currentVersion === marker.previousVersion) {
    return { kind: "interrupted", currentVersion, targetVersion: marker.targetVersion };
  }
  return { kind: "none" };
}

export function writePendingInstallMarker(marker: PendingInstallMarker): void {
  try {
    window.localStorage.setItem(PENDING_INSTALL_KEY, JSON.stringify(marker));
  } catch {
    // Sem armazenamento local disponível.
  }
}

export function readPendingInstallMarker(): PendingInstallMarker | null {
  try {
    const raw = window.localStorage.getItem(PENDING_INSTALL_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingInstallMarker>;
    if (
      typeof parsed.previousVersion === "string" &&
      typeof parsed.targetVersion === "string" &&
      typeof parsed.startedAt === "number"
    ) {
      return {
        previousVersion: parsed.previousVersion,
        targetVersion: parsed.targetVersion,
        startedAt: parsed.startedAt,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingInstallMarker(): void {
  try {
    window.localStorage.removeItem(PENDING_INSTALL_KEY);
  } catch {
    // Ignora falha de storage.
  }
}

export interface UpdateController {
  getState(): UpdateState;
  subscribe(listener: (state: UpdateState) => void): () => void;
  check(): Promise<void>;
  download(): Promise<void>;
  install(currentVersion: string): Promise<void>;
}

export function createUpdateController(provider: UpdateProvider): UpdateController {
  let state: UpdateState = { kind: "idle" };
  const listeners = new Set<(next: UpdateState) => void>();

  const setState = (next: UpdateState) => {
    state = next;
    for (const listener of listeners) listener(state);
  };

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    async check() {
      if (
        state.kind === "checking" ||
        state.kind === "downloading" ||
        state.kind === "ready_to_install" ||
        state.kind === "installing"
      ) {
        return;
      }

      setState({ kind: "checking" });
      const configured = await provider.isChannelConfigured().catch(() => false);
      if (!configured) {
        setState({ kind: "unconfigured" });
        return;
      }

      try {
        const available = await provider.check();
        if (!available) {
          setState({ kind: "up_to_date", checkedAt: new Date().toISOString() });
          return;
        }
        setState({ kind: "available", update: available });
      } catch (err) {
        const isNetwork = err instanceof UpdateNetworkError;
        const message = isNetwork
          ? "Sem conexão para verificar atualizações. O aplicativo continua funcionando normalmente."
          : err instanceof Error && err.message.trim()
            ? err.message
            : "Não foi possível verificar atualizações agora.";
        setState({ kind: "error", message, isNetwork, update: null });
      }
    },

    async download() {
      const target =
        state.kind === "available"
          ? state.update
          : state.kind === "error" && state.update
            ? state.update
            : null;
      if (!target) return;

      setState({ kind: "downloading", update: target, downloadedBytes: 0, totalBytes: null });
      try {
        await provider.download((downloadedBytes, totalBytes) => {
          setState({ kind: "downloading", update: target, downloadedBytes, totalBytes });
        });
        setState({ kind: "ready_to_install", update: target });
      } catch (err) {
        const isNetwork = err instanceof UpdateNetworkError;
        const message = isNetwork
          ? "A conexão caiu durante o download. Tente baixar novamente quando a internet voltar."
          : err instanceof Error && err.message.trim()
            ? err.message
            : "Não foi possível baixar ou validar a assinatura da atualização.";
        setState({ kind: "error", message, isNetwork, update: target });
      }
    },

    async install(currentVersion: string) {
      if (state.kind !== "ready_to_install") return;
      const target = state.update;

      writePendingInstallMarker({
        previousVersion: currentVersion,
        targetVersion: target.version,
        startedAt: Date.now(),
      });
      setState({ kind: "installing", update: target });

      try {
        await provider.install();
      } catch (err) {
        clearPendingInstallMarker();
        const message =
          err instanceof Error && err.message.trim()
            ? err.message
            : "Não foi possível concluir a instalação agora.";
        setState({ kind: "error", message, isNetwork: false, update: target });
      }
    },
  };
}
