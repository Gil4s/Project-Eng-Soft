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
    expect(screen.getByRole("button", { name: "Fechar janela" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Verificar agora" }));
    await waitFor(() => {
      expect(screen.getByText("Versão 0.5.0 disponível")).toBeTruthy();
    });

    const novidades = screen.getByRole("region", { name: "Novidades da versão" });
    const anteriores = screen.getByRole("complementary");
    expect(novidades.contains(screen.getByText("Barra superior operacional e card sintetizado."))).toBe(true);
    expect(anteriores.contains(screen.getByText("Versões anteriores"))).toBe(true);
    expect(novidades.compareDocumentPosition(anteriores) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Baixar v0.5.0" }));
    await waitFor(() => {
      expect(screen.getByText("Versão 0.5.0 pronta para instalar")).toBeTruthy();
    });

    fireEvent.click(screen.getByRole("button", { name: "Instalar e reiniciar" }));
    await waitFor(() => {
      expect(install).toHaveBeenCalledOnce();
      expect(screen.queryByRole("button", { name: "Fechar janela" })).toBeNull();
    });
  });

  it("usa o ícone de download, muda de verde para azul e oferece adiar a atualização durante a operação", async () => {
    const check = vi
      .fn<UpdateProviderPort["check"]>()
      .mockResolvedValueOnce(null)
      .mockResolvedValue({ version: "1.2.0", notes: null, date: null });
    const download = vi.fn(async () => undefined);
    render(
      <UpdateProvider
        version="1.1.0"
        provider={{ isChannelConfigured: async () => true, check, download, install: async () => undefined }}
      >
        <UpdateIndicator variant="titlebar" />
        <UpdateAvailableDialog authenticated />
      </UpdateProvider>,
    );

    fireEvent(window, new Event("online"));
    const atual = await screen.findByRole("button", { name: "CosturaOS atualizado. Ver detalhes" });
    expect(atual.className).toContain("text-green");
    expect(atual.querySelector(".lucide-download")).toBeTruthy();
    fireEvent(window, new Event("online"));
    expect(await screen.findByRole("dialog", { name: "Nova versão 1.2.0 pronta" })).toBeTruthy();
    expect(screen.getByText(/Quer baixar a atualização agora/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Depois" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const nova = screen.getByRole("button", { name: "Nova versão 1.2.0 disponível" });
    expect(nova.className).toContain("bg-blue-600");
    expect(nova.querySelector(".lucide-download")).toBeTruthy();
    fireEvent(window, new Event("online"));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Nova versão 1.2.0 disponível" })).toBeTruthy(),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(download).not.toHaveBeenCalled();
  });

  it("separa o cabeçalho das notas e oferece só Entendi para dispensar as novidades", () => {
    const sampleMd = `# 0.5.0\n\nResumo da versão.\n\nO que muda:\n- Item novo: descrição curta.\n\n# 0.4.0\n\nResumo anterior.\n`;

    render(
      <UpdateProvider version="0.5.0" autoCheck={false}>
        <WhatsNewDialog version="0.5.0" authenticated markdown={sampleMd} />
      </UpdateProvider>,
    );

    const titulo = screen.getByRole("heading", { name: "Novidades da versão 0.5.0" });
    const cabecalho = titulo.closest("header");
    expect(cabecalho?.contains(screen.getByText("Versão 0.5.0"))).toBe(true);
    expect(cabecalho?.contains(screen.getByText("Resumo da versão."))).toBe(false);
    expect(cabecalho?.contains(screen.getByRole("complementary"))).toBe(false);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Entendi"]);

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
