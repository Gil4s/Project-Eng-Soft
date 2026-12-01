// @vitest-environment jsdom
import type { ConfiguracaoOficina, Servico } from "@costuraos/shared";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ServicosGatewayContext } from "./servicos.context";
import type { ServicosGateway } from "./servicos.gateway";
import { AjustesPage } from "@/features/ajustes/AjustesPage";
import { ServicosPage } from "./ServicosPage";

afterEach(cleanup);

function criarGatewayFake(): ServicosGateway {
  let servicos: Servico[] = [
    {
      id: "srv-1",
      nome: "Regulagem de ponto e tensão",
      classificacao_tempo: "rapido_40min",
      duracao_minutos: 40,
      preco_base: 60,
      ativo: true,
      criado_em: "2026-11-20T10:00:00.000Z",
    },
    {
      id: "srv-2",
      nome: "Reparo de placa eletrônica",
      classificacao_tempo: "complexo_4h",
      duracao_minutos: 240,
      preco_base: 180,
      ativo: false,
      criado_em: "2026-11-20T10:00:00.000Z",
    },
  ];
  let config: ConfiguracaoOficina = {
    id: 1,
    capacidade_diaria_min: 480,
    limite_maquinas_simultaneas: 8,
    dias_funcionamento: [1, 2, 3, 4, 5, 6],
    fuso_horario: "America/Fortaleza",
    atualizado_em: "2026-11-20T10:00:00.000Z",
  };

  return {
    listarServicos: vi.fn(async () => [...servicos]),
    criarServico: vi.fn(async (input) => {
      const novo: Servico = {
        id: `srv-${servicos.length + 1}`,
        ...input,
        ativo: true,
        criado_em: "2026-11-29T10:00:00.000Z",
      };
      servicos = [...servicos, novo];
      return novo;
    }),
    atualizarServico: vi.fn(async (input) => {
      servicos = servicos.map((s) => (s.id === input.id ? { ...s, ...input } : s));
      return servicos.find((s) => s.id === input.id)!;
    }),
    alternarAtivo: vi.fn(async (id, ativo) => {
      servicos = servicos.map((s) => (s.id === id ? { ...s, ativo } : s));
      return servicos.find((s) => s.id === id)!;
    }),
    obterConfiguracao: vi.fn(async () => ({ ...config })),
    atualizarConfiguracao: vi.fn(async (input) => {
      config = { ...config, ...input };
      return { ...config };
    }),
  };
}

function renderizar(gateway: ServicosGateway, pagina = <ServicosPage />) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <ServicosGatewayContext.Provider value={gateway}>{pagina}</ServicosGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("ServicosPage (CSU12)", () => {
  it("lista serviços ativos e inativos e permite filtrar e desativar sem excluir", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);

    await screen.findByText("Regulagem de ponto e tensão");
    expect(screen.getByText("Reparo de placa eletrônica")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Ativos/ }));
    expect(screen.queryByText("Reparo de placa eletrônica")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Desativar" }));
    await waitFor(() => {
      expect(gateway.alternarAtivo).toHaveBeenCalledWith("srv-1", false);
    });
  });

  it("cadastra novo serviço no catálogo", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);

    await screen.findByText("Regulagem de ponto e tensão");

    fireEvent.click(screen.getByRole("button", { name: "Novo serviço" }));
    fireEvent.change(screen.getByLabelText("Nome do serviço"), { target: { value: "Troca de correia" } });
    fireEvent.change(screen.getByLabelText("Duração"), { target: { value: "0.5" } });
    fireEvent.change(screen.getByLabelText("Preço base (R$)"), { target: { value: "45" } });
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar serviço" }));

    await waitFor(() => {
      expect(gateway.criarServico).toHaveBeenCalledWith({
        nome: "Troca de correia",
        classificacao_tempo: "rapido_40min",
        duracao_minutos: 30,
        preco_base: 45,
      });
    });

    expect(screen.queryByText("Funcionamento da oficina")).toBeNull();
  });

  it("mostra funcionamento e acesso da equipe em Ajustes e salva a capacidade", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway, <AjustesPage />);
    await screen.findByText("Funcionamento da oficina");
    expect(screen.getByText("Acesso da equipe")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Novo serviço" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Tempo de bancada por dia (minutos)"), {
      target: { value: "420" },
    });
    fireEvent.change(screen.getByLabelText("Limite físico (máquinas na oficina)"), {
      target: { value: "10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar funcionamento" }));

    await waitFor(() => {
      expect(gateway.atualizarConfiguracao).toHaveBeenCalledWith(
        expect.objectContaining({
          capacidade_diaria_min: 420,
          limite_maquinas_simultaneas: 10,
        }),
      );
    });
  });
  it("mantém os 40 minutos de um serviço anterior e converte dias pela jornada configurada", async () => {
    const gateway = criarGatewayFake();
    const config = await gateway.obterConfiguracao();
    vi.mocked(gateway.obterConfiguracao).mockResolvedValue({ ...config, capacidade_diaria_min: 420 });
    renderizar(gateway);
    await screen.findByText("Regulagem de ponto e tensão");
    fireEvent.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    expect((screen.getByLabelText("Unidade de tempo") as HTMLSelectElement).value).toBe("minutos");
    expect((screen.getByLabelText("Duração") as HTMLInputElement).value).toBe("40");
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));
    await waitFor(() =>
      expect(gateway.atualizarServico).toHaveBeenCalledWith(expect.objectContaining({ duracao_minutos: 40 })),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Novo serviço" }));
    fireEvent.change(screen.getByLabelText("Nome do serviço"), { target: { value: "Revisão" } });
    fireEvent.change(screen.getByLabelText("Unidade de tempo"), { target: { value: "dias" } });
    fireEvent.change(screen.getByLabelText("Duração"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Preço base (R$)"), { target: { value: "125" } });
    fireEvent.click(screen.getByRole("button", { name: "Cadastrar serviço" }));
    await waitFor(() =>
      expect(gateway.criarServico).toHaveBeenCalledWith(expect.objectContaining({ duracao_minutos: 840 })),
    );
  });
});
