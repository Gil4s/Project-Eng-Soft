// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClientesPage } from "./ClientesPage";
import * as clientesApi from "./clientesApi";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderizar() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <ClientesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ClientesPage (CSU01 / RF02)", () => {
  it("lista clientes com telefone e CPF formatados e abre modal de edição", async () => {
    vi.spyOn(clientesApi, "searchClientes").mockResolvedValue([
      {
        id: "cli-1",
        nome: "Maria do Carmo Silva",
        telefone: "84998121234",
        whatsapp: "84998121234",
        cpf_cnpj: "12345678901",
        endereco: "Rua das Flores, 120",
        criado_em: "2026-11-20T10:00:00.000Z",
        atualizado_em: "2026-11-20T10:00:00.000Z",
      },
    ]);

    renderizar();

    await screen.findByText("Maria do Carmo Silva");
    expect(screen.getByText("(84) 99812-1234")).toBeTruthy();
    expect(screen.getByText("123.456.789-01")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(await screen.findByText("Editar cliente")).toBeTruthy();
    expect((screen.getByLabelText("Nome completo") as HTMLInputElement).value).toBe("Maria do Carmo Silva");
  });

  it("cadastra novo cliente com máscara progressiva no celular", async () => {
    vi.spyOn(clientesApi, "searchClientes").mockResolvedValue([]);
    const createSpy = vi.spyOn(clientesApi, "createCliente").mockResolvedValue({
      id: "cli-2",
      nome: "Carlos Souza",
      telefone: "84999112233",
      whatsapp: "84999112233",
      cpf_cnpj: null,
      endereco: null,
      criado_em: "2026-11-29T10:00:00.000Z",
      atualizado_em: "2026-11-29T10:00:00.000Z",
    });

    renderizar();
    await screen.findByText("Nenhum cliente encontrado.");

    fireEvent.click(screen.getByRole("button", { name: "Novo cliente" }));
    fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Carlos Souza" } });
    fireEvent.change(screen.getByLabelText("Celular com DDD (WhatsApp)"), {
      target: { value: "84999112233" },
    });

    expect((screen.getByLabelText("Celular com DDD (WhatsApp)") as HTMLInputElement).value).toBe(
      "(84) 99911-2233",
    );

    fireEvent.click(screen.getByRole("button", { name: "Salvar cliente" }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        nome: "Carlos Souza",
        telefone: "84999112233",
        whatsapp: "84999112233",
        cpf_cnpj: null,
        endereco: null,
      });
    });
  });
});
