// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EntregaGatewayContext } from "./entrega.context";
import { criarOrdensEntregaDemonstracao } from "./entrega.demo";
import type { EntregaGateway } from "./entrega.gateway";
import { criarEntregaGatewayMemoria } from "./entrega.gateway.memoria";
import { EntregaPage } from "./EntregaPage";

afterEach(() => {
  cleanup();
});

function renderEntregaPage(gateway: EntregaGateway) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <EntregaGatewayContext.Provider value={gateway}>
        <EntregaPage />
      </EntregaGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("EntregaPage (CSU11)", () => {
  it("bloqueia a confirmação enquanto faltam acessórios e encaminha OS pronta para Pagamento e Garantia ao conferir tudo", async () => {
    const gateway = criarEntregaGatewayMemoria({
      ordens: criarOrdensEntregaDemonstracao(),
      agora: () => new Date("2026-11-22T15:00:00.000Z"),
    });

    renderEntregaPage(gateway);

    await screen.findByText("Acessórios registrados na entrada");

    const botaoConfirmar = screen.getByRole("button", {
      name: /Confirmar devolução e seguir para pagamento/i,
    }) as HTMLButtonElement;
    expect(botaoConfirmar.disabled).toBe(true);

    // Marca todos os acessórios da entrada (RN01)
    fireEvent.click(screen.getByRole("button", { name: "Marcar todos" }));
    expect(botaoConfirmar.disabled).toBe(false);

    fireEvent.click(botaoConfirmar);

    await waitFor(() => {
      expect(screen.getByText(/Devolução conferida — próxima etapa: Pagamento e Garantia/i)).toBeTruthy();
    });

    expect(screen.getByText("R$ 60,00")).toBeTruthy();
    expect(gateway.statusAtual("de000000-0000-4000-8000-000000009001")).toBe("pronta");
  });

  it("filtra OS recusadas e encerra direto como Entregue sem cobrança e sem garantia após conferir devolução", async () => {
    const gateway = criarEntregaGatewayMemoria({
      ordens: criarOrdensEntregaDemonstracao(),
      agora: () => new Date("2026-11-22T16:30:00.000Z"),
    });

    renderEntregaPage(gateway);

    await screen.findByText("Acessórios registrados na entrada");

    // Filtra para Recusadas
    fireEvent.click(screen.getByRole("button", { name: /Recusadas/i }));

    await waitFor(() => {
      expect(screen.getByText(/OS com orçamento recusado/i)).toBeTruthy();
    });

    const botaoEncerrar = screen.getByRole("button", {
      name: /Confirmar devolução e encerrar OS \(Entregue\)/i,
    }) as HTMLButtonElement;
    expect(botaoEncerrar.disabled).toBe(true);

    // Conferência item a item
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBeGreaterThan(0);
    for (const checkbox of checkboxes) {
      fireEvent.click(checkbox);
    }

    expect(botaoEncerrar.disabled).toBe(false);
    fireEvent.click(botaoEncerrar);

    await waitFor(() => {
      expect(screen.getByText(/sem cobrança e sem termo de garantia/i)).toBeTruthy();
    });

    expect(gateway.statusAtual("de000000-0000-4000-8000-000000009009")).toBe("entregue");
    expect(gateway.historicoRegistrado()).toHaveLength(1);
  });

  it("exibe estado vazio amigável quando não há OS aguardando retirada", async () => {
    const gateway = criarEntregaGatewayMemoria({ ordens: [] });

    renderEntregaPage(gateway);

    await screen.findByText("Nenhuma máquina aguardando retirada");
  });
});
