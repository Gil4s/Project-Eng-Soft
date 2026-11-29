// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { OrcamentoGateway } from "./orcamento.gateway";
import { OrcamentoGatewayContext } from "./orcamento.context";
import { criarOrcamentoGatewayMemoria, type OrdemMemoria } from "./orcamento.gateway.memoria";
import { OrcamentoPage } from "./OrcamentoPage";

const EM_DIAGNOSTICO: OrdemMemoria = {
  id: "d1",
  numero_os: "OS-2026-0101",
  status: "diagnostico",
  cliente_nome: "Francisca Lima",
  cliente_whatsapp: "(84) 99812-3344",
  maquina: "Singer 2250",
  defeito_relatado: "Pula ponto.",
};

const AGUARDANDO: OrdemMemoria = {
  id: "a1",
  numero_os: "OS-2026-0102",
  status: "aguardando_aprovacao",
  cliente_nome: "Ana Beatriz",
  cliente_whatsapp: "(84) 99654-1234",
  maquina: "Brother JX4000",
  defeito_relatado: "Motor para.",
  orcamento: {
    laudo_tecnico: "Motor gasto.",
    itens: [
      { tipo: "servico", descricao: "Troca de motor", quantidade: 1, valor_unitario: 120 },
      { tipo: "peca", descricao: "Motor 100 W", quantidade: 1, valor_unitario: 189.9 },
    ],
    valor_desconto: 10,
  },
};

function renderizar(gateway: OrcamentoGateway, rota = "/orcamento") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <OrcamentoGatewayContext.Provider value={gateway}>
        <MemoryRouter initialEntries={[rota]}>
          <OrcamentoPage />
        </MemoryRouter>
      </OrcamentoGatewayContext.Provider>
    </QueryClientProvider>,
  );
}

const totalExibido = () =>
  within(screen.getByLabelText("Totais do orçamento")).getByText("Total").nextElementSibling?.textContent;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("OrcamentoPage (CSU06)", () => {
  it("lista as OS por etapa e pede para escolher uma", async () => {
    renderizar(criarOrcamentoGatewayMemoria({ ordens: [EM_DIAGNOSTICO, AGUARDANDO] }));

    const laudoAFazer = await screen.findByRole("region", { name: /Laudo a fazer/ });
    expect(within(laudoAFazer).getByText("OS-2026-0101")).toBeTruthy();
    const aguardando = screen.getByRole("region", { name: /Aguardando o cliente/ });
    expect(within(aguardando).getByText("OS-2026-0102")).toBeTruthy();
    expect(screen.getByText(/Escolha uma OS na lista/)).toBeTruthy();
  });

  it("monta o orçamento, recalcula o total e envia para aprovação", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [EM_DIAGNOSTICO] });
    renderizar(gateway, "/orcamento?os=d1");

    fireEvent.change(await screen.findByLabelText("Laudo técnico"), {
      target: { value: "Lançadeira desregulada." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar serviço" }));
    fireEvent.change(screen.getByLabelText("Descrição do item 1"), { target: { value: "Regulagem" } });
    fireEvent.change(screen.getByLabelText("Valor unitário do item 1"), { target: { value: "80" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar peça" }));
    fireEvent.change(screen.getByLabelText("Descrição do item 2"), { target: { value: "Agulha" } });
    fireEvent.change(screen.getByLabelText("Quantidade do item 2"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Valor unitário do item 2"), { target: { value: "4.5" } });
    fireEvent.change(screen.getByLabelText("Desconto (R$)"), { target: { value: "3.5" } });

    expect(totalExibido()).toBe("R$ 90,00");

    fireEvent.click(screen.getByRole("button", { name: "Salvar e aguardar aprovação" }));

    await waitFor(() => expect(gateway.statusAtual("d1")).toBe("aguardando_aprovacao"));
    expect(await screen.findByText(/aguardando a aprovação do cliente/)).toBeTruthy();
    expect(await screen.findByRole("button", { name: "Cliente aprovou" })).toBeTruthy();
  });

  it("não salva sem laudo nem com desconto maior que o orçamento", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [EM_DIAGNOSTICO] });
    renderizar(gateway, "/orcamento?os=d1");

    fireEvent.click(await screen.findByRole("button", { name: "Adicionar serviço" }));
    fireEvent.change(screen.getByLabelText("Descrição do item 1"), { target: { value: "Regulagem" } });
    fireEvent.change(screen.getByLabelText("Valor unitário do item 1"), { target: { value: "50" } });
    fireEvent.change(screen.getByLabelText("Desconto (R$)"), { target: { value: "60" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar e aguardar aprovação" }));

    expect(await screen.findByText("Escreva o laudo técnico.")).toBeTruthy();
    expect(screen.getByText("O desconto não pode ser maior que a soma dos serviços e peças.")).toBeTruthy();
    expect(gateway.statusAtual("d1")).toBe("diagnostico");
  });

  it("registra a aprovação e tira a OS da lista", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [AGUARDANDO] });
    renderizar(gateway, "/orcamento?os=a1");

    expect(await screen.findByDisplayValue("Motor gasto.")).toBeTruthy();
    expect(totalExibido()).toBe("R$ 299,90");

    fireEvent.click(screen.getByRole("button", { name: "Cliente aprovou" }));

    expect(await screen.findByText("OS-2026-0102 aprovada: foi para Em Bancada.")).toBeTruthy();
    expect(gateway.statusAtual("a1")).toBe("em_bancada");
    expect(screen.queryByRole("link", { name: /OS-2026-0102/ })).toBeNull();
  });

  it("pede confirmação antes de registrar a recusa", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [AGUARDANDO] });
    renderizar(gateway, "/orcamento?os=a1");

    fireEvent.click(await screen.findByRole("button", { name: "Cliente recusou" }));
    expect(gateway.statusAtual("a1")).toBe("aguardando_aprovacao");

    fireEvent.click(screen.getByRole("button", { name: "Confirmar recusa" }));

    await waitFor(() => expect(gateway.statusAtual("a1")).toBe("recusada"));
  });

  it("bloqueia a decisão enquanto há alteração não salva", async () => {
    renderizar(criarOrcamentoGatewayMemoria({ ordens: [AGUARDANDO] }), "/orcamento?os=a1");

    fireEvent.change(await screen.findByLabelText("Desconto (R$)"), { target: { value: "20" } });

    expect(screen.getByText("Salve as alterações antes de registrar a decisão.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cliente aprovou" }).hasAttribute("disabled")).toBe(true);
  });

  it("mostra o erro de carregamento com a opção de tentar de novo", async () => {
    const base = criarOrcamentoGatewayMemoria({ ordens: [] });
    renderizar({ ...base, listarOrdens: () => Promise.reject(new Error("Sem conexão.")) });

    expect((await screen.findByRole("alert")).textContent).toContain("Sem conexão.");
    expect(screen.getByRole("button", { name: "Tentar de novo" })).toBeTruthy();
  });

  it("mostra o estado vazio", async () => {
    renderizar(criarOrcamentoGatewayMemoria({ ordens: [] }));
    expect(await screen.findByText("Nenhuma OS em diagnóstico ou aguardando aprovação.")).toBeTruthy();
  });

  describe("envio pelo WhatsApp (CSU07)", () => {
    it("mostra a prévia, abre o wa.me no clique e anota o envio no histórico", async () => {
      const abrir = vi.spyOn(window, "open").mockReturnValue(null);
      const gateway = criarOrcamentoGatewayMemoria({ ordens: [AGUARDANDO] });
      renderizar(gateway, "/orcamento?os=a1");

      expect(await screen.findByText(/Olá, Ana! O orçamento da sua máquina Brother JX4000/)).toBeTruthy();

      fireEvent.click(screen.getByRole("button", { name: "Enviar pelo WhatsApp" }));

      expect(abrir).toHaveBeenCalledTimes(1);
      expect(abrir.mock.calls[0]?.[0]).toMatch(/^https:\/\/wa\.me\/5584996541234\?text=Ol%C3%A1%2C%20Ana!/);
      expect(await screen.findByText("WhatsApp aberto. Confira a mensagem e envie por lá.")).toBeTruthy();
      expect(gateway.historico()).toMatchObject([
        {
          status_anterior: "aguardando_aprovacao",
          status_novo: "aguardando_aprovacao",
          observacao: "Orçamento enviado pelo WhatsApp.",
        },
      ]);
    });

    it("avisa quando o cliente não tem WhatsApp válido", async () => {
      renderizar(
        criarOrcamentoGatewayMemoria({ ordens: [{ ...AGUARDANDO, cliente_whatsapp: "123" }] }),
        "/orcamento?os=a1",
      );

      expect(await screen.findByText(/não tem um número de WhatsApp válido/)).toBeTruthy();
      expect(screen.queryByRole("button", { name: "Enviar pelo WhatsApp" })).toBeNull();
    });

    it("bloqueia o envio enquanto o orçamento tem alteração não salva", async () => {
      const abrir = vi.spyOn(window, "open").mockReturnValue(null);
      renderizar(criarOrcamentoGatewayMemoria({ ordens: [AGUARDANDO] }), "/orcamento?os=a1");

      await screen.findByRole("button", { name: "Enviar pelo WhatsApp" });
      fireEvent.change(screen.getByLabelText("Desconto (R$)"), { target: { value: "20" } });

      const botao = screen.getByRole("button", { name: "Enviar pelo WhatsApp" });
      expect(botao.hasAttribute("disabled")).toBe(true);
      fireEvent.click(botao);
      expect(abrir).not.toHaveBeenCalled();
    });

    it("não mostra o envio antes de o orçamento ser registrado", async () => {
      renderizar(criarOrcamentoGatewayMemoria({ ordens: [EM_DIAGNOSTICO] }), "/orcamento?os=d1");

      await screen.findByLabelText("Laudo técnico");
      expect(screen.queryByRole("region", { name: "Enviar ao cliente" })).toBeNull();
    });
  });
});
