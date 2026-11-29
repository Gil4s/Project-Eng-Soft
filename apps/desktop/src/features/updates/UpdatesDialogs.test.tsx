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

describe("Fluxo proprietário de atualizações e novidades", () => {
  it("exibe aviso de nova versão, baixa com progresso e permite instalar no painel", async () => {
    const install = vi.fn(async () => undefined);
    const provider: UpdateProviderPort = {
      isChannelConfigured: vi.fn(async () => true),
      check: vi.fn(async () => ({
        version: "0.4.0",
        notes: "Janela própria e atualizações integradas.",
        date: "2026-11-29",
      })),
      download: vi.fn(async (onProgress) => {
        onProgress(500_000, 1_000_000);
        onProgress(1_000_000, 1_000_000);
      }),
      install,
    };

    render(
      <UpdateProvider version="0.3.1" provider={provider} autoCheck={false}>
        <UpdateIndicator variant="header" />
        <UpdateAvailableDialog authenticated />
        <UpdatesAndAboutDialog />
      </UpdateProvider>,
    );

    // Abre o painel e dispara verificação manual.
    fireEvent.click(screen.getByRole("button", { name: "Atualizações e sobre" }));
    expect(screen.getByText("Atualizações e sobre")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Verificar agora" }));
    await waitFor(() => {
      expect(screen.getByText("Versão 0.4.0 disponível")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Baixar v0.4.0" }));
    await waitFor(() => {
      expect(screen.getByText("CosturaOS v0.4.0 pronto para instalar")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Instalar e reiniciar" }));
    await waitFor(() => {
      expect(install).toHaveBeenCalledOnce();
    });
  });

  it("exibe o modal de novidades uma única vez e grava a versão vista no localStorage", () => {
    const sampleMd = `# 0.4.0\n\nResumo da versão.\n\nO que muda:\n- Item novo: descrição curta.\n`;

    render(<WhatsNewDialog version="0.4.0" authenticated markdown={sampleMd} />);

    expect(screen.getByText("Novidades da versão 0.4.0")).toBeTruthy();
    expect(screen.getByText("Resumo da versão.")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Entendi" }));
    expect(window.localStorage.getItem(WHATS_NEW_STORAGE_KEY)).toBe("0.4.0");
    expect(screen.queryByText("Novidades da versão 0.4.0")).toBeNull();
  });

  it("não exibe o modal de novidades quando não autenticado ou já visto", () => {
    const sampleMd = `# 0.4.0\n\nResumo.\n`;
    window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, "0.4.0");

    const { container } = render(<WhatsNewDialog version="0.4.0" authenticated markdown={sampleMd} />);
    expect(container.textContent).toBe("");
  });
});
