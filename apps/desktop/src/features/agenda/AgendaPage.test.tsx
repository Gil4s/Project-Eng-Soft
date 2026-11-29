// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgendaGatewayContext } from "./agenda.context";
import type { AgendaGateway } from "./agenda.gateway";
import { AgendaPage } from "./AgendaPage";

afterEach(cleanup);

function renderizar(gateway: AgendaGateway) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AgendaGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <AgendaPage />
        </MemoryRouter>
      </AgendaGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("AgendaPage (RF08)", () => {
  it("exibe lotação física, ocupação diária da bancada e ordens agendadas em modo somente leitura", async () => {
    const gateway: AgendaGateway = {
      carregarAgenda: vi.fn(async () => ({
        lotacao: { maquinas_na_oficina: 8, limite_maquinas: 8, acima_do_limite: true },
        dias: [
          {
            dia: "2026-11-30",
            funciona: true,
            os_agendadas: 1,
            minutos_ocupados: 240,
            capacidade_min: 480,
            minutos_livres: 240,
            lotado: false,
          },
          {
            dia: "2026-12-01",
            funciona: false,
            os_agendadas: 0,
            minutos_ocupados: 0,
            capacidade_min: 0,
            minutos_livres: 0,
            lotado: false,
          },
        ],
        ordens: [
          {
            id: "os-3",
            numero_os: "OS-2026-9003",
            status: "em_bancada" as const,
            classificacao_tempo: "complexo_4h" as const,
            duracao_prevista_min: 240,
            previsao_entrega: "2026-11-30T15:00:00.000Z",
            cliente_nome: "Confecções Fio de Ouro",
            maquina: "Jack A4",
            servico_nome: "Troca de motor",
          },
        ],
      })),
    };

    renderizar(gateway);

    await screen.findByText("OS-2026-9003");
    expect(screen.getByText(/Ao vivo · somente leitura/)).toBeTruthy();
    expect(screen.getByText("8 / 8 máquinas")).toBeTruthy();
    expect(screen.getByText("Oficina fechada")).toBeTruthy();
    expect(screen.getByText(/Jack A4/)).toBeTruthy();
    expect(screen.getByText("Troca de motor")).toBeTruthy();
  });
});
