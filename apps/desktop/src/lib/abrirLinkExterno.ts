import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";

// Abre um link fora do app: no app instalado, pelo navegador padrão do sistema (plugin opener do
// Tauri, permissão opener:default); no navegador (dev:desktop:web), numa aba nova.
// Use para wa.me (orçamento e termo de garantia), portal do cliente e links de ajuda.
export async function abrirLinkExterno(url: string): Promise<void> {
  if (isTauri()) {
    await openUrl(url);
    return;
  }

  // No navegador, abrir fora do clique conta como pop-up: chame esta função direto no onClick,
  // sem esperar nada antes. Com noopener, window.open devolve null mesmo quando abre a aba.
  window.open(url, "_blank", "noopener,noreferrer");
}
