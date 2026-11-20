import { isTauri } from "@tauri-apps/api/core";
import { relaunch } from "@tauri-apps/plugin-process";
import { check } from "@tauri-apps/plugin-updater";

// Ao abrir o app instalado, procura uma versão nova publicada pelo workflow de release.
// Não roda no navegador (dev:desktop:web) nem em `tauri dev`.
export async function checkForUpdates(): Promise<void> {
  if (!isTauri() || import.meta.env.DEV) return;

  try {
    const update = await check();
    if (!update) return;

    const accepted = window.confirm(
      `O CosturaOS ${update.version} está disponível. Instalar agora? O app vai reiniciar.`,
    );
    if (!accepted) return;

    await update.downloadAndInstall();
    await relaunch();
  } catch (error) {
    // Sem internet ou servidor de atualização fora do ar: o app segue funcionando.
    console.warn("Não foi possível verificar atualizações:", error);
  }
}
