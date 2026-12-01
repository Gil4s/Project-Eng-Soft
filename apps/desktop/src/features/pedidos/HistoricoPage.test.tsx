// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, expect, it, vi } from "vitest";
import { getSupabaseClient } from "@/infrastructure/supabase";
import { HistoricoPage } from "./HistoricoPage";
import { PedidosPage } from "./PedidosPage";

vi.mock("@/infrastructure/supabase", () => ({ getSupabaseClient: vi.fn() }));

afterEach(cleanup);

it("mostra valores por serviço no histórico e abre o orçamento, pagamento e movimentações", async () => {
  const data = "2026-12-01T12:00:00Z";
  const pedido = {
    id: "pedido-1",
    numero_os: "OS-1",
    status: "entregue",
    data_entrada: data,
    valor_total: 125,
    valor_servicos: 110,
    valor_pecas: 20,
    valor_desconto: 5,
    servicos: { nome: "Revisão" },
    clientes: { nome: "Ana" },
    pagamentos: [
      { id: "p1", metodo: "dinheiro", status: "aprovado", valor: 125, data_pagamento: data },
      { id: "p2", metodo: "pix", status: "recusado", valor: 125, data_pagamento: data },
    ],
    itens_servico_peca: [{ id: "i1", tipo: "peca", descricao: "Agulha", quantidade: 2, subtotal: 20 }],
  };
  const recusado = {
    ...pedido,
    id: "pedido-2",
    numero_os: "OS-2",
    status: "recusada",
    pagamentos: [],
    servicos: { nome: "Troca de motor" },
  };
  const from = vi.fn((tabela: string) => ({
    select: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    range: vi.fn().mockResolvedValue({
      data:
        tabela === "ordens_servico"
          ? [pedido, recusado]
          : [{ id: "m1", status_novo: "entregue", data_mudanca: data, observacao: "Retirada confirmada." }],
      error: null,
    }),
    maybeSingle: vi.fn().mockResolvedValue({ data: pedido, error: null }),
  }));
  vi.mocked(getSupabaseClient).mockReturnValue({ from } as unknown as ReturnType<typeof getSupabaseClient>);

  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/historico"]}>
        <Routes>
          <Route path="/historico" element={<HistoricoPage />} />
          <Route path="/pedidos" element={<PedidosPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );

  const revisao = await screen.findByRole("link", { name: /Revisão/ });
  expect(within(revisao).getByText("Recebido")).toBeTruthy();
  expect(within(revisao).getByText("R$ 125,00")).toBeTruthy();
  expect(within(screen.getByRole("link", { name: /Troca de motor/ })).getByText("Sem cobrança")).toBeTruthy();
  fireEvent.click(revisao);

  const financeiro = await screen.findByRole("region", { name: "Financeiro do pedido" });
  expect(within(financeiro).getByText(/Agulha/)).toBeTruthy();
  expect(within(financeiro).getByText("R$ 5,00")).toBeTruthy();
  expect(within(financeiro).getByText(/Dinheiro.*Aprovado/)).toBeTruthy();
  expect(await screen.findByText("Retirada confirmada.")).toBeTruthy();
});
