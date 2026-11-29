// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgendaGatewayContext } from "./agenda.context";
import type { AgendaGateway } from "./agenda.gateway";
import { AgendaPage } from "./AgendaPage";

afterEach(cleanup);

function renderizar(gateway: AgendaGateway, agoraReferencia = new Date(2026, 10, 29, 10, 0, 0)) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AgendaGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <AgendaPage agoraReferencia={agoraReferencia} />
        </MemoryRouter>
      </AgendaGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("AgendaPage (Mapa de Calor + 3 Próximas Entregas + Modal do Dia)", () => {
  it("renderiza o calendário mapa de calor, lista somente as 3 próximas entregas e abre o modal ao clicar no dia", async () => {
    const gateway: AgendaGateway = {
      carregarAgenda: vi.fn(async () => ({
        lotacao: { maquinas_na_oficina: 6, limite_maquinas: 8, acima_do_limite: false },
        dias: [
          {
            dia: "2026-11-29",
            funciona: false,
            os_agendadas: 0,
            minutos_ocupados: 0,
            capacidade_min: 0,
            minutos_livres: 0,
            lotado: false,
          },
          {
            dia: "2026-11-30",
            funciona: true,
            os_agendadas: 5,
            minutos_ocupados: 480,
            capacidade_min: 480,
            minutos_livres: 0,
            lotado: true,
          },
        ],
        ordens: [
          {
            id: "os-1",
            numero_os: "OS-2026-9001",
            status: "em_bancada" as const,
            classificacao_tempo: "complexo_4h" as const,
            duracao_prevista_min: 240,
            previsao_entrega: "2026-11-30T10:00:00",
            cliente_nome: "Confecções Fio de Ouro",
            maquina: "Jack A4",
            servico_nome: "Troca de motor",
          },
          {
            id: "os-2",
            numero_os: "OS-2026-9002",
            status: "pronta" as const,
            classificacao_tempo: "rapido_40min" as const,
            duracao_prevista_min: 40,
            previsao_entrega: "2026-12-01T14:00:00",
            cliente_nome: "Maria Clara",
            maquina: "Singer 2250",
            servico_nome: "Regulagem",
          },
          {
            id: "os-3",
            numero_os: "OS-2026-9003",
            status: "diagnostico" as const,
            classificacao_tempo: "rapido_40min" as const,
            duracao_prevista_min: 40,
            previsao_entrega: "2026-12-02T16:00:00",
            cliente_nome: "José Lima",
            maquina: "Brother PE800",
            servico_nome: "Revisão geral",
          },
          {
            id: "os-4",
            numero_os: "OS-2026-9004",
            status: "recebida" as const,
            classificacao_tempo: "rapido_40min" as const,
            duracao_prevista_min: 40,
            previsao_entrega: "2026-12-05T16:00:00",
            cliente_nome: "Quarto Cliente",
            maquina: "Elgin Genius",
            servico_nome: "Limpeza",
          },
        ],
      })),
    };

    renderizar(gateway);

    // Painel direito mostra somente as 3 entregas mais próximas (os-4 fica fora da fila de 3)
    const painelProximas = await screen.findByRole("complementary", { name: "Próximas entregas" });
    expect(within(painelProximas).getByText("OS-2026-9001")).toBeTruthy();
    expect(within(painelProximas).getByText("OS-2026-9002")).toBeTruthy();
    expect(within(painelProximas).getByText("OS-2026-9003")).toBeTruthy();
    expect(within(painelProximas).queryByText("OS-2026-9004")).toBeNull();

    // Clica no dia 30/11 (lotado / mapa de calor vermelho) e valida o modal sobreposto
    const botaoDia30 = screen.getByRole("button", { name: /2026-11-30: 5 pedidos/i });
    expect(botaoDia30.className).toContain("bg-red-600");
    fireEvent.click(botaoDia30);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("OS-2026-9001")).toBeTruthy();
    expect(within(dialog).getByText(/Troca de motor/)).toBeTruthy();
    expect(within(dialog).getByRole("button", { name: /Abrir Serviço para este dia/i })).toBeTruthy();
  });
});
