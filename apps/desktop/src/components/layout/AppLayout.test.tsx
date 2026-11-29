// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Kanban, Users } from "lucide-react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppLayout, type AppRouteItem } from "./AppLayout";

const sampleRoutes: AppRouteItem[] = [
  {
    path: "/clientes",
    label: "Clientes",
    description: "Busca e cadastro de clientes",
    section: "Entrada",
    icon: Users,
  },
  {
    path: "/bancada",
    label: "Bancada",
    description: "Painel das ordens de serviço",
    section: "Oficina",
    icon: Kanban,
  },
];

afterEach(() => {
  cleanup();
});

describe("AppLayout", () => {
  it("renderiza menu lateral, cabeçalho com a rota ativa e conteúdo principal", () => {
    render(
      <MemoryRouter initialEntries={["/bancada"]}>
        <AppLayout routes={sampleRoutes}>
          <p>Conteúdo da bancada</p>
        </AppLayout>
      </MemoryRouter>,
    );

    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Bancada" })).toBeTruthy();
    expect(screen.getByText("Painel das ordens de serviço")).toBeTruthy();
    expect(screen.getByText("Conteúdo da bancada")).toBeTruthy();
  });

  it("oculta menu lateral e cabeçalho quando hideChrome é true", () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AppLayout routes={sampleRoutes} hideChrome>
          <p>Tela de login</p>
        </AppLayout>
      </MemoryRouter>,
    );

    expect(screen.queryByRole("navigation", { name: "Navegação principal" })).toBeNull();
    expect(screen.getByText("Tela de login")).toBeTruthy();
  });

  it("exibe o e-mail do usuário autenticado e aciona o botão Sair", () => {
    const onSignOut = vi.fn();
    render(
      <MemoryRouter initialEntries={["/bancada"]}>
        <AppLayout routes={sampleRoutes} userEmail="balcao@costuraos.test" onSignOut={onSignOut}>
          <p>Conteúdo</p>
        </AppLayout>
      </MemoryRouter>,
    );

    expect(screen.getByText("balcao@costuraos.test")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("abre e fecha o menu lateral responsivo pelo botão de menu e tecla Escape", () => {
    render(
      <MemoryRouter initialEntries={["/bancada"]}>
        <AppLayout routes={sampleRoutes}>
          <p>Conteúdo</p>
        </AppLayout>
      </MemoryRouter>,
    );

    const botaoMenu = screen.getByRole("button", { name: "Abrir menu de navegação" });
    expect(botaoMenu.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(botaoMenu);
    expect(botaoMenu.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("button", { name: "Fechar menu" })).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(botaoMenu.getAttribute("aria-expanded")).toBe("false");
  });
});
