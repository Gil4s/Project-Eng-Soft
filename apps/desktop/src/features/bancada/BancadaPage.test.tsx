// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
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

describe("BancadaPage (CSU05 — 4 colunas simplificadas)", () => {
  it("exibe exatamente 4 colunas ativas e oculta entregues", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [
          ordem("1", { status: "recebida" }),
          ordem("2", { status: "diagnostico" }),
          ordem("3", { status: "em_bancada" }),
          ordem("4", { status: "aguardando_peca" }),
          ordem("5", { status: "pronta" }),
          ordem("6", { status: "entregue" }),
        ],
      }),
    );

    await screen.findByText("OS-2026-1");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
    expect(within(coluna("Entrada e Orçamento")).getByText("OS-2026-1")).toBeTruthy();
    expect(within(coluna("Entrada e Orçamento")).getByText("OS-2026-2")).toBeTruthy();
    expect(within(coluna("Em Conserto")).getByText("OS-2026-3")).toBeTruthy();
    expect(within(coluna("Aguardando Peça")).getByText("OS-2026-4")).toBeTruthy();
    expect(within(coluna("Pronta")).getByText("OS-2026-5")).toBeTruthy();
    expect(screen.queryByText("OS-2026-6")).toBeNull();
  });

  it("oferece ações diretas por etapa e envia Pronta para a tela de Entrega", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [ordem("1", { status: "em_bancada", valor_total: 125 }), ordem("2", { status: "pronta" })],
      }),
    );

    const cartaoEmConserto = await screen.findByRole("article", { name: "OS-2026-1" });
    expect(within(cartaoEmConserto).getByText("R$ 125,00")).toBeTruthy();
    expect(
      within(cartaoEmConserto).getByRole("link", { name: "Ver detalhes de OS-2026-1" }).getAttribute("href"),
    ).toBe("/pedidos?os=1");
    const botoes = within(cartaoEmConserto)
      .getAllByRole("button")
      .map((botao) => botao.textContent);
    expect(botoes).toEqual(["Marcar pronta (OS-2026-1)", "Falta peça (OS-2026-1)"]);

    const cartaoPronta = screen.getByRole("article", { name: "OS-2026-2" });
    expect(within(cartaoPronta).queryByRole("button")).toBeNull();
    expect(within(cartaoPronta).getByRole("link", { name: /Registrar entrega/ })).toBeTruthy();
  });

  it("atualiza o painel e oferece a mensagem de retirada após confirmar Pronta", async () => {
    const copiar = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: copiar } });
    const gateway = criarBancadaGatewayMemoria({
      ordens: [ordem("1", { status: "em_bancada", servico_nome: "Regulagem" })],
      agora: () => new Date("2026-12-01T02:30:00Z"),
    });
    renderizar(gateway);

    fireEvent.click(await screen.findByRole("button", { name: /Marcar pronta/ }));

    await waitFor(() => expect(screen.getByText("OS-2026-1")).toBeTruthy());
    expect(gateway.historico()).toMatchObject([{ status_anterior: "em_bancada", status_novo: "pronta" }]);
    const popup = await screen.findByRole("dialog", { name: "Avisar cliente da retirada" });
    fireEvent.click(within(popup).getByRole("button", { name: "Copiar mensagem" }));
    expect(copiar).toHaveBeenCalledWith(
      "Olá, Cliente 1! Concluímos seu serviço (Regulagem) no dia 30/11/2026. Seu pedido está pronto para retirada. Até logo!",
    );
    fireEvent.click(within(popup).getByRole("button", { name: "Fechar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("avança automaticamente Recebida para Em Diagnóstico em 1 clique ao clicar em Fazer orçamento", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "recebida" })] });
    renderizar(gateway);

    fireEvent.click(await screen.findByRole("button", { name: /Fazer orçamento/ }));

    await waitFor(() =>
      expect(gateway.historico()).toMatchObject([
        { status_anterior: "recebida", status_novo: "diagnostico" },
      ]),
    );
  });

  it("move o cartão arrastando até uma coluna permitida", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "em_bancada" })] });
    renderizar(gateway);
    const cartao = await screen.findByRole("article", { name: "OS-2026-1" });
    const alvo = coluna("Aguardando Peça");
    document.elementFromPoint = () => alvo;

    fireEvent.pointerDown(cartao, { button: 0, pointerType: "mouse", clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 200, clientY: 40 });
    expect(screen.getByText("Soltar em Aguardando Peça")).toBeTruthy();
    fireEvent.pointerUp(window, { clientX: 200, clientY: 40 });

    await waitFor(() =>
      expect(gateway.historico()).toMatchObject([
        { status_anterior: "em_bancada", status_novo: "aguardando_peca" },
      ]),
    );
    expect(screen.queryByText("Soltar em Aguardando Peça")).toBeNull();
  });

  it("não move o cartão solto numa coluna que a regra não permite", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "recebida" })] });
    renderizar(gateway);
    const cartao = await screen.findByRole("article", { name: "OS-2026-1" });
    const alvo = coluna("Pronta");
    document.elementFromPoint = () => alvo;

    fireEvent.pointerDown(cartao, { button: 0, pointerType: "mouse", clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { clientX: 200, clientY: 40 });
    fireEvent.pointerUp(window, { clientX: 200, clientY: 40 });

    expect(gateway.historico()).toEqual([]);
    expect(within(coluna("Entrada e Orçamento")).getByText("OS-2026-1")).toBeTruthy();
  });

  it("mostra erro quando a regra recusa a mudança", async () => {
    const base = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "em_bancada" })] });
    const gateway: BancadaGateway = {
      ...base,
      moverOrdem: () => Promise.reject(new Error("Falta aprovar o orçamento.")),
    };
    renderizar(gateway);

    fireEvent.click(await screen.findByRole("button", { name: /Marcar pronta/ }));

    expect((await screen.findByRole("alert")).textContent).toContain("Falta aprovar o orçamento.");
    expect(within(coluna("Em Conserto")).getByText("OS-2026-1")).toBeTruthy();
  });

  it("avisa de forma compacta quando a oficina atinge o limite de máquinas (RN05)", async () => {
    renderizar(
      criarBancadaGatewayMemoria({
        ordens: [ordem("1"), ordem("2", { status: "recebida" })],
        limiteMaquinas: 2,
      }),
    );

    expect(await screen.findByText(/Bancada no limite:/)).toBeTruthy();
    expect(screen.getByText(/A oficina está com 2 de 2 máquinas\./)).toBeTruthy();
  });

  it("exibe o botão grande Abrir Serviço e estado vazio", async () => {
    renderizar(criarBancadaGatewayMemoria({ ordens: [] }));
    expect(await screen.findByText(/Nenhum serviço na bancada/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Abrir Serviço" })).toBeTruthy();
  });

  it("mostra o erro de carregamento com a opção de tentar de novo", async () => {
    const base = criarBancadaGatewayMemoria({ ordens: [] });
    renderizar({ ...base, listarOrdens: () => Promise.reject(new Error("Sem conexão.")) });

    expect((await screen.findByRole("alert")).textContent).toContain("Sem conexão.");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeTruthy();
  });
});
