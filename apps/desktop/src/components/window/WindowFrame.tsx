import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { DesktopTitlebar } from "./DesktopTitlebar";
import { prepareAndShowWindow, waitForDocumentFonts } from "./prepareWindow";

let startupPromise: Promise<boolean> | null = null;

export interface WindowFrameProps {
  version: string;
  contextLabel?: string | null;
  calendarDocked?: boolean;
  titlebarActions?: ReactNode;
  onOpenAbout?: () => void;
  children: ReactNode;
}

/**
 * Moldura desktop do CosturaOS:
 * - No Tauri (Windows): remove a barra nativa, prepara a janela sem piscar e exibe a barra própria.
 * - No navegador (desenvolvimento web): entrega o conteúdo em viewport travado sem controles falsos de janela.
 */
export function WindowFrame({
  version,
  contextLabel,
  calendarDocked = false,
  titlebarActions,
  onOpenAbout,
  children,
}: WindowFrameProps) {
  const [customBar, setCustomBar] = useState(false);
  const [maximized, setMaximized] = useState(true);
  const [focused, setFocused] = useState(true);

  useEffect(() => {
    if (!isTauri()) return;
    let active = true;
    const unlisteners: Array<() => void> = [];
    const currentWindow = getCurrentWindow();

    const register = (stop: () => void) => {
      if (active) unlisteners.push(stop);
      else stop();
    };

    startupPromise ??= prepareAndShowWindow(currentWindow, {
      customTitlebar: /Windows/i.test(navigator.userAgent),
      onEnableCustomTitlebar: () => {
        flushSync(() => setCustomBar(true));
      },
      waitForFonts: waitForDocumentFonts,
    });

    void (async () => {
      try {
        const enabled = await startupPromise;
        if (!active) return;
        setCustomBar(enabled);

        const [isMax, isFoc] = await Promise.all([currentWindow.isMaximized(), currentWindow.isFocused()]);
        if (!active) return;
        setMaximized(isMax);
        setFocused(isFoc);

        register(
          await currentWindow.onResized(() => {
            void currentWindow.isMaximized().then((value) => {
              if (active) setMaximized(value);
            });
          }),
        );
        register(
          await currentWindow.onFocusChanged(({ payload }) => {
            if (active) setFocused(payload);
          }),
        );
      } catch (error) {
        console.warn("Não foi possível inicializar os eventos da janela:", error);
      }
    })();

    return () => {
      active = false;
      for (const stop of unlisteners) stop();
    };
  }, []);

  if (!customBar) {
    return (
      <div className="flex h-dvh w-screen flex-col overflow-hidden bg-paper print:h-auto print:w-auto print:overflow-visible">
        {children}
      </div>
    );
  }

  return (
    <div
      data-calendar-docked={calendarDocked || undefined}
      className="costura-window-frame flex h-dvh w-screen flex-col overflow-hidden bg-paper print:h-auto print:w-auto print:overflow-visible"
    >
      <DesktopTitlebar
        version={version}
        contextLabel={contextLabel}
        maximized={maximized}
        focused={focused}
        onOpenAbout={onOpenAbout}
        onMinimize={() => {
          void getCurrentWindow().minimize();
        }}
        onToggleMaximize={() => {
          void getCurrentWindow().toggleMaximize();
        }}
        onClose={() => {
          void getCurrentWindow().close();
        }}
        actions={titlebarActions}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-visible">{children}</div>
    </div>
  );
}
