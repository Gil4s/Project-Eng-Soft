// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DesktopTitlebar } from "./DesktopTitlebar";

afterEach(cleanup);

describe("DesktopTitlebar", () => {
  it("exibe marca e versão, remove selo repetido da Bancada e mantém os controles de janela", () => {
    const onMinimize = vi.fn();
    const onToggleMaximize = vi.fn();
    const onClose = vi.fn();
    const onOpenAbout = vi.fn();

    render(
      <DesktopTitlebar
        version="0.6.0"
        contextLabel="Bancada"
        maximized={false}
        focused
        onMinimize={onMinimize}
        onToggleMaximize={onToggleMaximize}
        onClose={onClose}
        onOpenAbout={onOpenAbout}
        actions={<button type="button">Atualizações</button>}
      />,
    );

    expect(screen.getByText("CosturaOS")).toBeTruthy();
    expect(screen.getByText("v0.6.0")).toBeTruthy();
    expect(screen.queryByText("Bancada")).toBeNull();
    expect(screen.getByRole("button", { name: "Atualizações" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Versão 0\.6\.0/i }));
    fireEvent.click(screen.getByRole("button", { name: "Minimizar janela" }));
    fireEvent.click(screen.getByRole("button", { name: "Maximizar janela" }));
    fireEvent.click(screen.getByRole("button", { name: "Fechar CosturaOS" }));

    expect(onOpenAbout).toHaveBeenCalledOnce();
    expect(onMinimize).toHaveBeenCalledOnce();
    expect(onToggleMaximize).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
