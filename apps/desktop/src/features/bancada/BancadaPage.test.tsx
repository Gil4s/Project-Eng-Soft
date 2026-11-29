// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import type { BancadaGateway } from "./bancada.gateway";
import { BancadaGatewayContext } from "./bancada.context";
import { criarBancadaGatewayMemoria } from "./bancada.gateway.memoria";
import type { OrdemNaBancada } from "./bancada.model";
import { BancadaPage } from "./BancadaPage";

function ordem(id: string, parcial: Partial<OrdemNaBancada> = {}): OrdemNaBancada {
  return {
    id,
    numero_os: `OS-2026-${id}`,
    status: "em_bancada",
    classificacao_tempo: "rapido_40min",
    duracao_prevista_min: 40,
    previsao_entrega: null,
    cliente_nome: `Cliente ${id}`,
    maquina: "Singer 2250",
    ...parcial,
  };
}

function renderizar(gateway: BancadaGateway) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BancadaGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <BancadaPage />
        </MemoryRouter>
      </BancadaGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

function coluna(nome: string) {
  return screen.getByRole("region", { name: new RegExp(`^${nome}`) });
}

afterEach(cleanup);

describe("BancadaPage (CSU05)", () => {
  it("mostra uma coluna por status com as OS no lugar certo", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [ordem("1", { status: "recebida" }), ordem("2", { status: "pronta" })],
      }),
    );

    await screen.findByText("OS-2026-1");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(8);
    expect(within(coluna("Recebida")).getByText("OS-2026-1")).toBeTruthy();
    expect(within(coluna("Pronta")).getByText("OS-2026-2")).toBeTruthy();
  });

  it("oferece só os próximos status permitidos e manda a entrega para a tela de Entrega", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [ordem("1", { status: "em_bancada" }), ordem("2", { status: "pronta" })],
      }),
    );

    const cartaoEmBancada = await screen.findByRole("article", { name: "OS-2026-1" });
    const botoes = within(cartaoEmBancada)
      .getAllByRole("button")
      .map((botao) => botao.textContent);
    expect(botoes).toEqual(["Mover para Pronta (OS-2026-1)", "Mover para Aguardando Peça (OS-2026-1)"]);

    const cartaoPronta = screen.getByRole("article", { name: "OS-2026-2" });
    expect(within(cartaoPronta).queryByRole("button")).toBeNull();
    expect(within(cartaoPronta).getByRole("link", { name: /Entrega/ })).toBeTruthy();
  });

  it("move a OS, grava o histórico e atualiza o painel", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "em_bancada" })] });
    renderizar(gateway);

    fireEvent.click(await screen.findByRole("button", { name: /Mover para Pronta/ }));

    await waitFor(() => expect(within(coluna("Pronta")).getByText("OS-2026-1")).toBeTruthy());
    expect(gateway.historico()).toMatchObject([{ status_anterior: "em_bancada", status_novo: "pronta" }]);
    expect(screen.getByText("OS-2026-1 movida para Pronta.")).toBeTruthy();
  });

  it("mostra o erro quando a regra recusa a mudança (CSU05, E1)", async () => {
    const base = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "em_bancada" })] });
    const gateway: BancadaGateway = {
      ...base,
      moverOrdem: () => Promise.reject(new Error("Falta aprovar o orçamento.")),
    };
    renderizar(gateway);

    fireEvent.click(await screen.findByRole("button", { name: /Mover para Pronta/ }));

    expect((await screen.findByRole("alert")).textContent).toContain("Falta aprovar o orçamento.");
    expect(within(coluna("Em Bancada")).getByText("OS-2026-1")).toBeTruthy();
  });

  it("avisa quando a oficina atinge o limite de máquinas (RN05)", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [ordem("1"), ordem("2", { status: "recebida" })],
        limiteMaquinas: 2,
      }),
    );

    expect(await screen.findByText("Bancada no limite")).toBeTruthy();
    expect(screen.getByText("A oficina está com 2 de 2 máquinas.")).toBeTruthy();
  });

  it("mostra o estado vazio", async () => {
    renderizar(criarBancadaGatewayMemoria({ ordens: [] }));
    expect(await screen.findByText(/Nenhuma OS na bancada/)).toBeTruthy();
  });

  it("mostra o erro de carregamento com a opção de tentar de novo", async () => {
    const base = criarBancadaGatewayMemoria({ ordens: [] });
    renderizar({ ...base, listarOrdens: () => Promise.reject(new Error("Sem conexão.")) });

    expect((await screen.findByRole("alert")).textContent).toContain("Sem conexão.");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeTruthy();
  });
});
