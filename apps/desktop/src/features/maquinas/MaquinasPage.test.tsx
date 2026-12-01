// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MaquinasGatewayContext } from "./maquinas.context";
import type { MaquinaComCliente, MaquinasGateway } from "./maquinas.gateway";
import { MaquinasPage } from "./MaquinasPage";

afterEach(cleanup);

function criarGatewayFake(): MaquinasGateway {
  const maquinas: MaquinaComCliente[] = [
    {
      id: "eq-1",
      cliente_id: "cli-1",
      tipo_maquina: "domestica_mecanica",
      marca: "Brother",
      modelo: "JX4000",
      numero_serie: "BR-JX-55021",
      estado_conservacao: null,
      criado_em: "2026-11-20T10:00:00.000Z",
      cliente_nome: "José Arimatéia Costa",
      cliente_whatsapp: "(84) 99734-5521",
    },
  ];

  return {
    listarMaquinas: vi.fn(async () => maquinas),
    listarClientesOpcoes: vi.fn(async () => [
      { id: "cli-1", nome: "José Arimatéia Costa", whatsapp: "(84) 99734-5521" },
    ]),
    criarMaquina: vi.fn(async (input) => ({
      id: "eq-2",
      cliente_id: input.cliente_id,
      tipo_maquina: input.tipo_maquina,
      marca: input.marca,
      modelo: input.modelo,
      numero_serie: input.numero_serie ?? null,
      estado_conservacao: input.estado_conservacao ?? null,
      criado_em: "2026-11-29T10:00:00.000Z",
    })),
    atualizarMaquina: vi.fn(async (id, input) => ({
      id,
      cliente_id: input.cliente_id,
      tipo_maquina: input.tipo_maquina,
      marca: input.marca,
      modelo: input.modelo,
      numero_serie: input.numero_serie ?? null,
      estado_conservacao: input.estado_conservacao ?? null,
      criado_em: "2026-11-20T10:00:00.000Z",
    })),
    obterHistoricoMaquina: vi.fn(async () => [
      {
        id: "os-9002",
        numero_os: "OS-2026-9002",
        status: "entregue" as const,
        defeito_relatado: "Pulando ponto e quebrando agulha.",
        laudo_tecnico: "Lançadeira trocada.",
        servico_nome: "Troca de agulha ou lançadeira",
        data_entrada: "2026-11-23T10:30:00.000Z",
        data_conclusao: "2026-11-25T11:00:00.000Z",
        valor_total: 80,
        itens: [
          { tipo: "peca" as const, descricao: "Lançadeira original Brother", quantidade: 1, subtotal: 45 },
        ],
      },
    ]),
  };
}

function renderizar(gateway: MaquinasGateway) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MaquinasGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <MaquinasPage />
        </MemoryRouter>
      </MaquinasGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("MaquinasPage (CSU02 / RF14)", () => {
  it("lista máquinas com número de série e abre o histórico de manutenções (RF14)", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);

    await screen.findByText("Número de série: BR-JX-55021");
    expect(screen.queryByRole("columnheader", { name: "Nº de série" })).toBeNull();
    expect(screen.queryByRole("columnheader", { name: "Cliente" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Histórico" }));

    await screen.findByText("OS-2026-9002");
    expect(screen.getByText(/Cliente: José Arimatéia Costa/)).toBeTruthy();
    expect(screen.getByText(/Lançadeira original Brother/)).toBeTruthy();
    expect(screen.getByText(/R\$ 80,00/)).toBeTruthy();
  });

  it("cadastra nova máquina vinculada ao cliente (CSU02)", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);

    await screen.findByText("Número de série: BR-JX-55021");
    fireEvent.click(screen.getByRole("button", { name: "Nova máquina" }));

    await screen.findByRole("option", { name: "José Arimatéia Costa" });
    fireEvent.change(screen.getByLabelText("Marca"), { target: { value: "Singer" } });
    fireEvent.change(screen.getByLabelText("Modelo"), { target: { value: "Facilita Pro" } });
    fireEvent.change(screen.getByLabelText("Descrição da máquina (opcional)"), {
      target: { value: "Número de série: SG-2968-999\nPintura gasta na base" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar máquina" }));

    await waitFor(() => {
      expect(gateway.criarMaquina).toHaveBeenCalledWith(
        expect.objectContaining({
          cliente_id: "cli-1",
          marca: "Singer",
          modelo: "Facilita Pro",
          numero_serie: "SG-2968-999",
          estado_conservacao: "Número de série: SG-2968-999\nPintura gasta na base",
        }),
      );
    });
  });
  it("recupera a série anterior na descrição quando a máquina é editada", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);
    fireEvent.click(await screen.findByRole("button", { name: "Editar" }));
    expect((screen.getByLabelText("Descrição da máquina (opcional)") as HTMLTextAreaElement).value).toBe(
      "Número de série: BR-JX-55021",
    );
  });
});
