// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OrdensGatewayContext } from "./ordens.context";
import type { OrdensGateway } from "./ordens.gateway";
import { OrdensPage } from "./OrdensPage";

afterEach(cleanup);

function criarGatewayFake(): OrdensGateway {
  return {
    listarClientes: vi.fn(async () => [
      { id: "cli-1", nome: "Maria do Carmo Silva", telefone: "(84) 99812-1234", whatsapp: "(84) 99812-1234" },
    ]),
    listarEquipamentosPorCliente: vi.fn(async () => [
      {
        id: "eq-1",
        cliente_id: "cli-1",
        tipo_maquina: "domestica_mecanica" as const,
        marca: "Singer",
        modelo: "Facilita Pro 2968",
        numero_serie: "SG-2968-10483",
        estado_conservacao: null,
        criado_em: "2026-11-20T10:00:00.000Z",
      },
    ]),
    listarServicosAtivos: vi.fn(async () => [
      {
        id: "srv-1",
        nome: "Regulagem de ponto e tensão",
        classificacao_tempo: "rapido_40min" as const,
        duracao_minutos: 40,
        preco_base: 60,
        ativo: true,
        criado_em: "2026-11-20T10:00:00.000Z",
      },
    ]),
    obterLotacao: vi.fn(async () => ({
      maquinas_na_oficina: 8,
      limite_maquinas: 8,
      acima_do_limite: true,
    })),
    sugerirDiaBancada: vi.fn(async () => "2026-12-01"),
    abrirOrdem: vi.fn(async (input) => ({
      ordem: {
        id: "os-nova",
        numero_os: "OS-2026-0001",
        cliente_id: input.cliente_id,
        equipamento_id: input.equipamento_id,
        status: "em_bancada" as const,
        servico_id: input.servico_id,
        classificacao_tempo: "rapido_40min" as const,
        duracao_prevista_min: 40,
        defeito_relatado: input.defeito_relatado,
        laudo_tecnico: null,
        data_entrada: "2026-11-29T12:00:00.000Z",
        previsao_entrega: input.previsao_dia ? input.previsao_dia + "T20:00:00Z" : null,
        data_conclusao: null,
        valor_servicos: 0,
        valor_pecas: 0,
        valor_desconto: 0,
        valor_total: 0,
        atualizado_em: "2026-11-29T12:00:00.000Z",
      },
      checklist: {
        id: "chk-1",
        ordem_servico_id: "os-nova",
        pedal_eletrico: false,
        cabo_forca: false,
        caixa_bobina: false,
        quantidade_bobinas: 0,
        calcador_instalado: false,
        calcadores_adicionais: null,
        bastidores_bordar: null,
        outros_itens: input.acessorios ?? null,
        conferido_entrada_em: "2026-11-29T12:00:00.000Z",
        conferido_devolucao_em: null,
      },
      cliente_nome: "Maria do Carmo Silva",
      cliente_whatsapp: "(84) 99812-1234",
      maquina: "Singer Facilita Pro 2968",
      numero_serie: "SG-2968-10483",
      servico_nome: "Regulagem de ponto e tensão",
    })),
  };
}

function renderizar(gateway: OrdensGateway) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <OrdensGatewayContext.Provider value={gateway}>
        <MemoryRouter>
          <OrdensPage />
        </MemoryRouter>
      </OrdensGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

describe("OrdensPage (CSU03 / CSU04 / RN01 / RN02 / RN05)", () => {
  it("exibe aviso de lotação, exige aprovação do orçamento e abre a OS com triagem e sugestão de dia", async () => {
    const gateway = criarGatewayFake();
    renderizar(gateway);

    await screen.findByText(/Oficina no limite físico/);

    const botaoAbrir = screen.getByRole("button", { name: "Abrir Serviço" });
    expect((botaoAbrir as HTMLButtonElement).disabled).toBe(true);

    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "cli-1" } });
    await waitFor(() => {
      expect(gateway.listarEquipamentosPorCliente).toHaveBeenCalledWith("cli-1");
    });

    await screen.findByText(/Singer Facilita Pro 2968/);
    fireEvent.change(screen.getByLabelText("Máquina do cliente"), { target: { value: "eq-1" } });
    fireEvent.change(screen.getByLabelText("Serviço do catálogo"), {
      target: { value: "srv-1" },
    });

    await waitFor(() => {
      expect(gateway.sugerirDiaBancada).toHaveBeenCalledWith(40);
    });

    fireEvent.change(screen.getByLabelText("Defeito relatado pelo cliente"), {
      target: { value: "Linha embolando por baixo do tecido." },
    });

    const acessorios = screen.getByRole("textbox", { name: "Descreva os acessórios" }) as HTMLTextAreaElement;
    expect(acessorios.disabled).toBe(true);
    fireEvent.click(screen.getByLabelText("A máquina veio com acessórios"));
    fireEvent.change(acessorios, { target: { value: "Pedal e cabo" } });
    fireEvent.click(screen.getByLabelText("Cliente aprovou o orçamento"));
    expect((botaoAbrir as HTMLButtonElement).disabled).toBe(false);

    fireEvent.click(botaoAbrir);

    await screen.findByText("OS-2026-0001");
    expect(gateway.abrirOrdem).toHaveBeenCalledWith(
      expect.objectContaining({
        acessorios: "Pedal e cabo",
        previsao_dia: "2026-12-01",
      }),
    );
    expect(screen.getByRole("button", { name: "Imprimir etiqueta de balcão" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Enviar comprovante no WhatsApp" })).toBeTruthy();
  });
});
