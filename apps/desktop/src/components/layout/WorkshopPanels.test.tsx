// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Kanban } from "lucide-react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter, useLocation } from "react-router";
import { AppLayout } from "./AppLayout";
import { WorkshopCalendar } from "./WorkshopCalendar";
import { WorkshopPanels } from "./WorkshopPanels";

afterEach(cleanup);

function Location() {
  const location = useLocation();
  return <span>{location.pathname + location.search}</span>;
}

function renderWorkshop(path: string) {
  const routes = [
    { path: "/bancada", label: "Bancada" },
    { path: "/clientes", label: "Clientes" },
    { path: "/pedidos", label: "Pedidos" },
    { path: "/agenda", label: "Agenda" },
  ].map((route) => ({
    ...route,
    description: route.label,
    section: "Oficina" as const,
    icon: Kanban,
    element: <Location />,
  }));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppLayout routes={routes} summarySlot={<WorkshopCalendar receivedId={null} />}>
        <WorkshopPanels
          routes={routes}
          board={
            <>
              <input aria-label="Filtro" />
              <Location />
            </>
          }
        />
      </AppLayout>
    </MemoryRouter>,
  );
}

describe("Painéis operacionais", () => {
  it("preserva o filtro da bancada ao abrir e fechar o cadastro", async () => {
    renderWorkshop("/bancada");
    fireEvent.change(screen.getByRole("textbox", { name: "Filtro" }), { target: { value: "Silva" } });
    fireEvent.click(screen.getByRole("link", { name: "Clientes" }));
    expect(await screen.findByRole("dialog", { name: "Clientes" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect((screen.getByRole("textbox", { name: "Filtro" }) as HTMLInputElement).value).toBe("Silva");
  });

  it("abre a agenda pelo calendário central", async () => {
    renderWorkshop("/bancada");
    fireEvent.click(screen.getByRole("link", { name: "Abrir agenda" }));
    expect(await screen.findByRole("dialog", { name: "Agenda" })).toBeTruthy();
  });

  it.each([
    ["/orcamento?os=abc", "/pedidos?os=abc"],
    ["/entrega?os=abc", "/pedidos?os=abc&retirada=1"],
    ["/ordens?dia=2026-12-01", "/bancada?dia=2026-12-01&abrirServico=1"],
  ])("preserva o contexto do link %s", async (oldPath, expected) => {
    renderWorkshop(oldPath);
    expect(await screen.findByText(expected)).toBeTruthy();
  });

  it("mostra o pacote somente após a chegada de pedido", () => {
    const view = render(
      <MemoryRouter>
        <WorkshopCalendar receivedId={null} />
      </MemoryRouter>,
    );
    expect(screen.queryByText("Pedido recebido")).toBeNull();
    view.rerender(
      <MemoryRouter>
        <WorkshopCalendar receivedId="nova-os" />
      </MemoryRouter>,
    );
    expect(screen.getByText("Pedido recebido")).toBeTruthy();
  });
});
