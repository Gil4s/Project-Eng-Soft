// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Kanban, SlidersHorizontal, Users, Wrench } from "lucide-react";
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
    path: "/maquinas",
    label: "Máquinas",
    description: "Cadastro de máquinas",
    section: "Entrada",
    icon: Wrench,
  },
  {
    path: "/bancada",
    label: "Bancada",
    description: "Painel das ordens de serviço",
    section: "Oficina",
    icon: Kanban,
  },
  {
    path: "/servicos",
    label: "Serviços",
    description: "Catálogo de serviços",
    section: "Oficina",
    icon: SlidersHorizontal,
  },
  {
    path: "/ajustes",
    label: "Ajustes",
    description: "Funcionamento da oficina",
    section: "Oficina",
    icon: SlidersHorizontal,
  },
];

afterEach(() => {
  cleanup();
});

describe("AppLayout (barra superior operacional)", () => {
  it("renderiza barra superior limpa sem Abrir OS nem selo de versão duplicado nem descrição redundante", () => {
    render(
      <MemoryRouter initialEntries={["/bancada"]}>
        <AppLayout
          routes={[
            ...sampleRoutes,
            {
              path: "/ordens",
              label: "Abrir Serviço",
              description: "Abertura de serviço",
              section: "Entrada",
              icon: Kanban,
            },
          ]}
          version="0.6.0"
          onOpenUpdates={vi.fn()}
          summarySlot={<span>3/8 máq.</span>}
        >
          <p>Conteúdo da bancada</p>
        </AppLayout>
      </MemoryRouter>,
    );

    const nav = screen.getByRole("navigation", { name: "Navegação principal" });
    expect(nav).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1, name: "Bancada" })).toBeTruthy();
    expect(screen.queryByText("Painel das ordens de serviço")).toBeNull();
    expect(screen.queryByText("Abrir Serviço")).toBeNull();
    expect(screen.queryByText("v0.6.0")).toBeNull();
    expect(screen.getByText("3/8 máq.")).toBeTruthy();
    expect(screen.getByText("Conteúdo da bancada")).toBeTruthy();

    expect(screen.getByRole("link", { name: "Clientes" }).getAttribute("href")).toBe("/clientes");
    expect(screen.getByRole("link", { name: "Máquinas" }).getAttribute("href")).toBe("/maquinas");
    expect(screen.getByRole("link", { name: "Serviços" }).getAttribute("href")).toBe("/servicos");
    expect(screen.getByRole("link", { name: "Ajustes" }).getAttribute("href")).toBe("/ajustes");
  });

  it("oculta barra superior quando hideChrome é true", () => {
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

    expect(screen.getByTitle("balcao@costuraos.test")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("abre e fecha o menu responsivo pelo botão de menu e tecla Escape", () => {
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
