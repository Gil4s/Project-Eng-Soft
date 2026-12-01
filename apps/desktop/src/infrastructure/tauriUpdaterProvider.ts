import { invoke, isTauri } from "@tauri-apps/api/core";
import { relaunch } from "@tauri-apps/plugin-process";
import { check as checkPluginUpdate } from "@tauri-apps/plugin-updater";
import { UpdateNetworkError, type AvailableUpdate, type UpdateProvider } from "@/application/appUpdates";

export type DownloadEventPayload =
  | { event: "Started"; data: { contentLength?: number } }
  | { event: "Progress"; data: { chunkLength: number } }
  | { event: "Finished" };

export interface UpdatePackageAdapter {
  version: string;
  body?: string;
  date?: string;
  download(onEvent?: (event: DownloadEventPayload) => void): Promise<void>;
  install(): Promise<void>;
  close?(): Promise<void>;
}

export interface UpdaterRuntimeAdapter {
  isChannelConfigured(): Promise<boolean>;
  check(options: { timeout: number }): Promise<UpdatePackageAdapter | null>;
  relaunch(): Promise<void>;
}

const CHECK_TIMEOUT_MS = 15_000;

function normalizeUpdateError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error);
  if (/error sending request|network|connect|dns|timed? ?out|offline|os error|unreachable/i.test(message)) {
    return new UpdateNetworkError();
  }
  return error instanceof Error ? error : new Error(message);
}

/** Cria o provedor de atualização desacoplado do runtime do Tauri para facilitar testes. */
export function createTauriUpdaterProvider(adapter: UpdaterRuntimeAdapter): UpdateProvider {
  let pendingPackage: UpdatePackageAdapter | null = null;

  return {
    isChannelConfigured: () => adapter.isChannelConfigured(),

    async check(): Promise<AvailableUpdate | null> {
      await pendingPackage?.close?.().catch(() => undefined);
      pendingPackage = null;
      try {
        pendingPackage = await adapter.check({ timeout: CHECK_TIMEOUT_MS });
      } catch (error) {
        throw normalizeUpdateError(error);
      }

      if (!pendingPackage) return null;
      return {
        version: pendingPackage.version,
        notes: pendingPackage.body?.trim() ? pendingPackage.body.trim() : null,
        date: pendingPackage.date ?? null,
      };
    },

    async download(onProgress) {
      if (!pendingPackage) {
        throw new Error("Nenhuma atualização verificada para baixar.");
      }

      let downloaded = 0;
      let total: number | null = null;

      try {
        await pendingPackage.download((event) => {
          if (event.event === "Started") {
            total = event.data.contentLength ?? null;
            onProgress(0, total);
          } else if (event.event === "Progress") {
            downloaded += event.data.chunkLength;
            onProgress(downloaded, total);
          }
        });
      } catch (error) {
        throw normalizeUpdateError(error);
      }
    },

    async install() {
      if (!pendingPackage) {
        throw new Error("Nenhuma atualização baixada para instalar.");
      }
      await pendingPackage.install();
      await adapter.relaunch();
    },
  };
}

/** Provedor padrão da aplicação: ativo no build Tauri instalado; inativo no navegador ou `tauri dev`. */
export function createDefaultUpdaterProvider(): UpdateProvider {
  if (!isTauri() || import.meta.env.DEV) {
    return {
      isChannelConfigured: async () => false,
      check: async () => null,
      download: async () => undefined,
      install: async () => undefined,
    };
  }

  return createTauriUpdaterProvider({
    isChannelConfigured: async () => {
      try {
        return await invoke<boolean>("canal_atualizacao_configurado");
      } catch {
        return false;
      }
    },
    check: async ({ timeout }) => {
      const found = await checkPluginUpdate({ timeout });
      return found as UpdatePackageAdapter | null;
    },
    relaunch: () => relaunch(),
  });
}
