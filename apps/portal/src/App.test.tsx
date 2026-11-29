// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { MENSAGEM_ERRO_GENERICA } from "@/application/consultarOs";
import type { ExecutorRpcConsultaOS } from "@/infrastructure/supabase";

afterEach(() => {
  cleanup();
});

describe("Portal do Cliente (App)", () => {
  it("pré-preenche o número da OS pela query string ?os= e consulta com sucesso exibindo destaque de retirada para status pronta", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [
        {
          numero_os: "OS-2026-9001",
          status: "pronta",
          marca: "Singer",
          modelo: "Facilita Pro 2968",
          laudo_tecnico: "Tensão da linha inferior regulada e testada.",
          previsao_entrega: "2026-11-22T19:00:00.000Z",
        },
      ],
      error: null,
    });

    render(<App executarRpc={rpc} initialSearch="?os=os-2026-9001" />);

    const inputOs = screen.getByLabelText("Número da OS") as HTMLInputElement;
    expect(inputOs.value).toBe("OS-2026-9001");

    const inputUltimos4 = screen.getByLabelText("4 últimos dígitos do celular");
    fireEvent.change(inputUltimos4, { target: { value: "12ab34" } });
    expect((inputUltimos4 as HTMLInputElement).value).toBe("1234");

    fireEvent.click(screen.getByRole("button", { name: "Consultar OS" }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "OS-2026-9001" })).toBeTruthy();
    });

    expect(rpc).toHaveBeenCalledWith("OS-2026-9001", "1234");
    expect(screen.getByText("Singer Facilita Pro 2968")).toBeTruthy();
    expect(screen.getByText("Sua máquina está pronta para retirada!")).toBeTruthy();
    expect(screen.getByText("Tensão da linha inferior regulada e testada.")).toBeTruthy();

    // Permite voltar para consultar outra OS
    fireEvent.click(screen.getByRole("button", { name: "Consultar outra OS" }));
    expect(screen.getByRole("button", { name: "Consultar OS" })).toBeTruthy();
  });

  it("exibe o desvio Aguardando Peça na linha do tempo quando a OS está aguardando peça", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [
        {
          numero_os: "OS-2026-9005",
          status: "aguardando_peca",
          marca: "Brother",
          modelo: "PE800",
          laudo_tecnico: "Sensor do cabeçote com defeito. Peça encomendada.",
          previsao_entrega: "2026-11-25T17:00:00.000Z",
        },
      ],
      error: null,
    });

    render(<App executarRpc={rpc} initialSearch="" />);

    fireEvent.change(screen.getByLabelText("Número da OS"), { target: { value: "OS-2026-9005" } });
    fireEvent.change(screen.getByLabelText("4 últimos dígitos do celular"), { target: { value: "4407" } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar OS" }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "OS-2026-9005" })).toBeTruthy();
    });

    expect(screen.getByText("Brother PE800")).toBeTruthy();
    expect(
      screen.getByText("Reparo pausado temporariamente enquanto aguardamos a chegada da peça necessária."),
    ).toBeTruthy();
    expect(screen.queryByText("Sua máquina está pronta para retirada!")).toBeNull();
  });

  it("exibe aviso de retirada no balcão e etapa Recusada quando o orçamento foi recusado", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [
        {
          numero_os: "OS-2026-9009",
          status: "recusada",
          marca: "Singer",
          modelo: "Tradition 2250",
          laudo_tecnico: "Troca de motor recusada pela cliente.",
          previsao_entrega: null,
        },
      ],
      error: null,
    });

    render(<App executarRpc={rpc} initialSearch="" />);

    fireEvent.change(screen.getByLabelText("Número da OS"), { target: { value: "OS-2026-9009" } });
    fireEvent.change(screen.getByLabelText("4 últimos dígitos do celular"), { target: { value: "4407" } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar OS" }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "OS-2026-9009" })).toBeTruthy();
    });

    expect(screen.getByText("Orçamento recusado — retirada no balcão")).toBeTruthy();
    expect(screen.getByText("A definir pela oficina")).toBeTruthy();
    expect(screen.queryByText("Em Bancada")).toBeNull();
  });

  it("exibe alerta genérico acessível (role=alert) quando combinação não existe ou há erro (RNF04)", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [],
      error: null,
    });

    render(<App executarRpc={rpc} initialSearch="" />);

    fireEvent.change(screen.getByLabelText("Número da OS"), { target: { value: "OS-2026-0000" } });
    fireEvent.change(screen.getByLabelText("4 últimos dígitos do celular"), { target: { value: "0000" } });
    fireEvent.click(screen.getByRole("button", { name: "Consultar OS" }));

    const alerta = await screen.findByRole("alert");
    expect(alerta.textContent).toContain(MENSAGEM_ERRO_GENERICA);
  });
});
