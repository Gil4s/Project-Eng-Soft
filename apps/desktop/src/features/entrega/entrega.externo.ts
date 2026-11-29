import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";

// Abre links externos (ex.: wa.me do termo de garantia) pelo navegador padrão no Tauri ou em nova aba na web.
export async function abrirUrlExternaEntrega(url: string): Promise<void> {
  if (isTauri()) {
    await openUrl(url);
    return;
  }

  window.open(url, "_blank", "noopener,noreferrer");
}
