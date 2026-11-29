// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { MENSAGEM_ERRO_GENERICA } from "@/application/consultarOs";
import type { ExecutorRpcConsultaOS, PortalAuthGateway } from "@/infrastructure/supabase";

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

  it("exibe disponibilidade pública na aba Agenda sem expor dados pessoais", async () => {
    const carregarDisponibilidade = vi.fn(async () => [
      {
        dia: "2026-11-30",
        funciona: true,
        status_lotacao: "livre" as const,
        minutos_livres: 320,
        capacidade_min: 480,
        percentual_ocupado: 33,
        aceita_rapido: true,
        aceita_complexo: true,
      },
      {
        dia: "2026-12-01",
        funciona: true,
        status_lotacao: "lotado" as const,
        minutos_livres: 0,
        capacidade_min: 480,
        percentual_ocupado: 100,
        aceita_rapido: false,
        aceita_complexo: false,
      },
    ]);

    render(<App initialSearch="?aba=agenda" carregarDisponibilidade={carregarDisponibilidade} />);

    await waitFor(() => {
      expect(screen.getByText("Agenda da oficina")).toBeTruthy();
      expect(screen.getByText("Livre")).toBeTruthy();
      expect(screen.getByText("Lotado")).toBeTruthy();
    });
    expect(carregarDisponibilidade).toHaveBeenCalledWith(14);
  });

  it("permite criar conta com convite na aba Conta e confirmar o código OTP de 6 dígitos", async () => {
    const signUp = vi.fn(async () => ({ ok: true as const, needsEmailConfirmation: true }));
    const verifyOtp = vi.fn(async () => ({ ok: true as const }));

    render(
      <App
        initialSearch="?aba=conta"
        authGateway={{
          getSession: vi.fn(async () => null),
          onAuthChange: vi.fn(() => () => undefined),
          signIn: vi.fn(async () => ({ ok: true as const })),
          signUp,
          verifyOtp,
          resendOtp: vi.fn(async () => ({ ok: true as const })),
          signOut: vi.fn(async () => undefined),
        }}
      />,
    );

    fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Carlos Técnico" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "carlos@oficina.com" } });
    fireEvent.change(screen.getByLabelText("Código de convite da oficina"), {
      target: { value: "COSTURA-2026" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "SenhaForte123" } });
    fireEvent.change(screen.getByLabelText("Confirmar senha"), { target: { value: "SenhaForte123" } });
    fireEvent.click(screen.getByRole("button", { name: "Criar conta e enviar e-mail" }));

    await waitFor(() => {
      expect(screen.getByText("Confirme seu e-mail")).toBeTruthy();
    });

    fireEvent.change(screen.getByLabelText("Código de confirmação (6 dígitos)"), {
      target: { value: "654321" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar conta e entrar" }));

    await waitFor(() => {
      expect(verifyOtp).toHaveBeenCalledWith("carlos@oficina.com", "654321");
    });
  });

  it("abre direto na aba Conta com aviso claro quando chega de um link de confirmação de e-mail", async () => {
    render(
      <App
        initialSearch=""
        initialHash="#access_token=abc123&type=signup"
        authGateway={{
          getSession: vi.fn(
            async () =>
              ({
                user: { email: "operador@oficina.com" },
              }) as Awaited<ReturnType<PortalAuthGateway["getSession"]>>,
          ),
          onAuthChange: vi.fn(() => () => undefined),
          signIn: vi.fn(async () => ({ ok: true as const })),
          signUp: vi.fn(async () => ({ ok: true as const, needsEmailConfirmation: true })),
          verifyOtp: vi.fn(async () => ({ ok: true as const })),
          resendOtp: vi.fn(async () => ({ ok: true as const })),
          signOut: vi.fn(async () => undefined),
        }}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText(/E-mail confirmado com sucesso/i)).toBeTruthy();
      expect(screen.getByText("operador@oficina.com")).toBeTruthy();
    });
    expect(screen.queryByRole("heading", { name: "Consulte sua OS" })).toBeNull();
  });
});
