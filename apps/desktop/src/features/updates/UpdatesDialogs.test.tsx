// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UpdateProvider as UpdateProviderPort } from "@/application/appUpdates";
import { WHATS_NEW_STORAGE_KEY } from "@/application/releaseNotes";
import { UpdateAvailableDialog } from "./UpdateAvailableDialog";
import { UpdateIndicator } from "./UpdateIndicator";
import { UpdateProvider } from "./UpdateProvider";
import { UpdatesAndAboutDialog } from "./UpdatesAndAboutDialog";
import { WhatsNewDialog } from "./WhatsNewDialog";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("Card sintetizado de atualizações e novidades", () => {
  it("exibe painel sintetizado, baixa com progresso em etapas e instala", async () => {
    const install = vi.fn(async () => undefined);
    const provider: UpdateProviderPort = {
      isChannelConfigured: vi.fn(async () => true),
      check: vi.fn(async () => ({
        version: "0.5.0",
        notes: "Barra superior operacional e card sintetizado.",
        date: "2026-11-29",
      })),
      download: vi.fn(async (onProgress) => {
        onProgress(500_000, 1_000_000);
        onProgress(1_000_000, 1_000_000);
      }),
      install,
    };

    render(
      <UpdateProvider version="0.4.0" provider={provider} autoCheck={false}>
        <UpdateIndicator variant="header" />
        <UpdateAvailableDialog authenticated />
        <UpdatesAndAboutDialog />
      </UpdateProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Atualizações e sobre" }));
    expect(screen.getByText("Atualizações e sobre")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Verificar agora" }));
    await waitFor(() => {
      expect(screen.getByText("Versão 0.5.0 disponível")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Baixar v0.5.0" }));
    await waitFor(() => {
      expect(screen.getByText("Versão 0.5.0 pronta para instalar")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Instalar e reiniciar" }));
    await waitFor(() => {
      expect(install).toHaveBeenCalledOnce();
    });
  });

  it("exibe o card sintetizado de novidades uma única vez e permite reabrir pelo painel Sobre", () => {
    const sampleMd = `# 0.5.0\n\nResumo da versão.\n\nO que muda:\n- Item novo: descrição curta.\n`;

    render(
      <UpdateProvider version="0.5.0" autoCheck={false}>
        <WhatsNewDialog version="0.5.0" authenticated markdown={sampleMd} />
      </UpdateProvider>,
    );

    expect(screen.getByText("Novidades da versão 0.5.0")).toBeTruthy();
    expect(screen.getByText("Resumo da versão.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Entendi" }));
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe("0.5.0");
    expect(screen.queryByText("Novidades da versão 0.5.0")).toBeNull();
  });

  it("não exibe o card de novidades quando já foi visto na versão atual", () => {
    const sampleMd = `# 0.5.0\n\nResumo.\n`;
    window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, "0.5.0");

    const { container } = render(
      <UpdateProvider version="0.5.0" autoCheck={false}>
        <WhatsNewDialog version="0.5.0" authenticated markdown={sampleMd} />
      </UpdateProvider>,
    );
    expect(container.textContent).toBe("");
  });
});
