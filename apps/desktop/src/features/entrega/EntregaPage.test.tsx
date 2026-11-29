// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntregaGatewayContext } from "./entrega.context";
import { criarOrdensEntregaDemonstracao } from "./entrega.demo";
import type { EntregaGateway } from "./entrega.gateway";
import { criarEntregaGatewayMemoria } from "./entrega.gateway.memoria";
import { EntregaPage, type EntregaPageProps } from "./EntregaPage";

afterEach(() => {
  cleanup();
});

function renderEntregaPage(gateway: EntregaGateway, props: EntregaPageProps = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <EntregaGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <EntregaPage {...props} />
        </MemoryRouter>
      </EntregaGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("EntregaPage (CSU11, CSU09, CSU10)", () => {
  it("executa o fluxo completo de OS pronta: conferência -> PIX Sandbox (QR Code) -> Termo de Garantia 90 dias (imprimir e WhatsApp)", async () => {
    const gateway = criarEntregaGatewayMemoria({
      ordens: criarOrdensEntregaDemonstracao(),
      agora: () => new Date("2026-11-22T15:00:00.000Z"),
    });
    const onImprimir = vi.fn();
    const onAbrirWhatsApp = vi.fn();

    renderEntregaPage(gateway, { onImprimir, onAbrirWhatsApp });

    await screen.findByText("Acessórios registrados na entrada");

    const botaoConfirmar = screen.getByRole("button", {
      name: /Confirmar devolução e seguir para pagamento/i,
    }) as HTMLButtonElement;
    expect(botaoConfirmar.disabled).toBe(true);

    // 1. Conferência obrigatória dos acessórios (RN01)
    fireEvent.click(screen.getByRole("button", { name: "Marcar todos" }));
    expect(botaoConfirmar.disabled).toBe(false);
    fireEvent.click(botaoConfirmar);

    // 2. Seleção do PIX Sandbox (CSU09 / RN08)
    await screen.findByText(/Devolução conferida — Pagamento e Garantia/i);
    fireEvent.click(screen.getByRole("radio", { name: /PIX \(Sandbox\)/i }));
    fireEvent.click(screen.getByRole("button", { name: /Gerar QR Code PIX \(Sandbox\)/i }));

    await screen.findByRole("img", { name: /QR Code PIX Sandbox da OS-2026-9001/i });
    fireEvent.click(screen.getByRole("button", { name: /Simular confirmação do PIX/i }));

    // 3. Emissão do Termo de Garantia de 90 dias (CSU10 / RN06)
    await screen.findByText(/GAR-2026-9001-01/i);
    expect(screen.getByText(/Garantia até 20\/02\/2027/i)).toBeTruthy();
    expect(screen.getByText("Regulagem de ponto e tensão")).toBeTruthy();
    expect(gateway.statusAtual("de000000-0000-4000-8000-000000009001")).toBe("entregue");

    // 4. Ações de imprimir e enviar pelo WhatsApp
    fireEvent.click(screen.getByRole("button", { name: /Imprimir termo/i }));
    expect(onImprimir).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /Enviar pelo WhatsApp/i }));
    expect(onAbrirWhatsApp).toHaveBeenCalledTimes(1);
    expect(onAbrirWhatsApp.mock.calls[0]?.[0]).toMatch(/^https:\/\/wa\.me\/5584998121234\?text=/);
  });

  it("trata recusa no Sandbox de cartão e permite concluir o pagamento em dinheiro", async () => {
    const gateway = criarEntregaGatewayMemoria({
      ordens: criarOrdensEntregaDemonstracao(),
      agora: () => new Date("2026-11-22T15:00:00.000Z"),
    });

    renderEntregaPage(gateway);

    await screen.findByText("Acessórios registrados na entrada");
    fireEvent.click(screen.getByRole("button", { name: "Marcar todos" }));
    fireEvent.click(screen.getByRole("button", { name: /Confirmar devolução e seguir para pagamento/i }));

    await screen.findByText(/Forma de pagamento \(RN08\)/i);

    fireEvent.click(screen.getByRole("radio", { name: /Cartão de crédito/i }));
    fireEvent.click(screen.getByRole("button", { name: /Iniciar pagamento no Sandbox/i }));
    await screen.findByText(/Aguardando confirmação · Sandbox/i);

    fireEvent.click(screen.getByRole("button", { name: /Simular recusa/i }));
    const alerta = await screen.findByRole("alert");
    expect(alerta.textContent).toContain("Pagamento recusado");
    expect(gateway.statusAtual("de000000-0000-4000-8000-000000009001")).toBe("pronta");

    // Troca para Dinheiro e conclui a entrega
    fireEvent.click(screen.getByRole("radio", { name: /Dinheiro/i }));
    fireEvent.click(
      screen.getByRole("button", { name: /Confirmar recebimento em dinheiro e emitir garantia/i }),
    );

    await screen.findByText(/GAR-2026-9001-01/i);
    expect(gateway.statusAtual("de000000-0000-4000-8000-000000009001")).toBe("entregue");

    // Volta para a fila e confirma que a OS já saiu da lista pendente
    fireEvent.click(screen.getByRole("button", { name: /Voltar para a fila/i }));
    const restantes = await screen.findAllByText("OS-2026-9010");
    expect(restantes.length).toBeGreaterThan(0);
    expect(screen.queryByText("OS-2026-9001")).toBeNull();
  });

  it("filtra OS recusadas e encerra direto como Entregue sem cobrança e sem garantia após conferir devolução", async () => {
    const gateway = criarEntregaGatewayMemoria({
      ordens: criarOrdensEntregaDemonstracao(),
      agora: () => new Date("2026-11-22T16:30:00.000Z"),
    });

    renderEntregaPage(gateway);

    await screen.findByText("Acessórios registrados na entrada");

    fireEvent.click(screen.getByRole("button", { name: /Recusadas/i }));

    await waitFor(() => {
      expect(screen.getByText(/OS com orçamento recusado/i)).toBeTruthy();
    });

    const botaoEncerrar = screen.getByRole("button", {
      name: /Confirmar devolução e encerrar OS \(Entregue\)/i,
    }) as HTMLButtonElement;
    expect(botaoEncerrar.disabled).toBe(true);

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
