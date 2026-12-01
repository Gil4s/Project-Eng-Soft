// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SimuladorButton } from "./SimuladorButton";
import { SimuladorGatewayContext } from "./simulador.context";
import type { ResumoDoSimulador, SimuladorGateway } from "./simulador.gateway";

afterEach(cleanup);

const CENARIO = { ordens: 9, clientes: 6, maquinas: 8 };

function gatewayFalso(parcial: Partial<ResumoDoSimulador> = {}) {
  return {
    obterResumo: vi.fn(async () => ({
      permitido: true,
      ordens: 3,
      clientes: 1,
      maquinas: 2,
      ...parcial,
    })),
    montarCenario: vi.fn(async () => CENARIO),
  } satisfies SimuladorGateway;
}

function renderizar(gateway: SimuladorGateway) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <SimuladorGatewayContext.Provider value={gateway}>
        <MemoryRouter initialEntries={["/agenda"]}>
          <SimuladorButton />
          <Routes>
            <Route path="/agenda" element={<p>Tela da agenda</p>} />
            <Route path="/bancada" element={<p>Tela da bancada</p>} />
          </Routes>
        </MemoryRouter>
      </SimuladorGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

function abrir() {
  fireEvent.click(screen.getByRole("button", { name: "Simulador" }));
}

describe("botão Simulador", () => {
  it("mostra o que será apagado e não faz nada ao cancelar", async () => {
    const gateway = gatewayFalso();
    renderizar(gateway);
    abrir();

    expect(await screen.findByText(/3 ordens de serviço, 1 cliente e 2 máquinas/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(gateway.montarCenario).not.toHaveBeenCalled();
  });

  it("monta o cenário depois da confirmação e leva para a bancada", async () => {
    const gateway = gatewayFalso();
    renderizar(gateway);
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Apagar e montar cenário" }));

    expect(await screen.findByText("Tela da bancada")).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(gateway.montarCenario).toHaveBeenCalledTimes(1);
  });

  it("não oferece apagar quando a trava do banco está desligada", async () => {
    const gateway = gatewayFalso({ permitido: false });
    renderizar(gateway);
    abrir();

    expect(await screen.findByText(/desligado nesta oficina/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Apagar e montar cenário" })).toBeNull();
    expect(screen.getByRole("button", { name: "Entendi" })).toBeTruthy();
  });

  it("mantém a janela aberta e explica quando o banco recusa", async () => {
    const gateway = gatewayFalso();
    gateway.montarCenario.mockRejectedValueOnce(new Error("Não foi possível montar o cenário: recusado"));
    renderizar(gateway);
    abrir();
    fireEvent.click(await screen.findByRole("button", { name: "Apagar e montar cenário" }));

    expect((await screen.findByRole("alert")).textContent).toContain("recusado");
    expect(screen.getByText("Tela da agenda")).toBeTruthy();
  });
});
