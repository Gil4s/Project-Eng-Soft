// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { Kanban, Users } from "lucide-react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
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
});
