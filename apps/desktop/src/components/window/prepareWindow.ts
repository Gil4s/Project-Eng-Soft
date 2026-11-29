export interface WindowHandle {
  setDecorations(decorations: boolean): Promise<void>;
  maximize(): Promise<void>;
  show(): Promise<void>;
}

export interface PrepareWindowOptions {
  customTitlebar: boolean;
  onEnableCustomTitlebar: () => void;
  waitForFonts: () => Promise<void>;
}

const FONT_WAIT_TIMEOUT_MS = 1_500;

/** Aguarda fontes do documento com teto curto para nunca atrasar a abertura da janela. */
export async function waitForDocumentFonts(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  await Promise.race([
    document.fonts.ready.then(() => undefined).catch(() => undefined),
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, FONT_WAIT_TIMEOUT_MS);
    }),
  ]);
}

/**
 * Prepara e exibe a janela principal do CosturaOS sem piscar:
 * no Windows, remove a moldura nativa, ativa a barra própria, maximiza, aguarda fontes e exibe.
 */
export async function prepareAndShowWindow(
  win: WindowHandle,
  options: PrepareWindowOptions,
): Promise<boolean> {
  let usingCustomBar = false;

  if (options.customTitlebar) {
    try {
      await win.setDecorations(false);
      options.onEnableCustomTitlebar();
      usingCustomBar = true;
    } catch {
      // Se o ambiente recusar remover a moldura, segue com a moldura nativa normalmente.
      usingCustomBar = false;
    }
  }

  try {
    await win.maximize();
  } catch {
    // Segue com o tamanho inicial definido em tauri.conf.json.
  }

  await options.waitForFonts().catch(() => undefined);
  await win.show().catch(() => undefined);

  return usingCustomBar;
}
