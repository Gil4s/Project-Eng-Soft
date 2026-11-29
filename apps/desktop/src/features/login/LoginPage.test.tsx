// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/infrastructure/AuthProvider";
import type { SignInResult } from "@/infrastructure/authContext";
import { LoginPage } from "./LoginPage";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

function renderizar(onSignIn: (email: string, password: string) => Promise<SignInResult>) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route path="/login" element={<LoginPage version="0.3.1" onSignIn={onSignIn} />} />
          <Route path="/bancada" element={<p>Bancada carregada</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe("LoginPage (RF01)", () => {
  it("valida campos obrigatórios, alterna visibilidade da senha e exibe erro de credenciais", async () => {
    const onSignIn = vi.fn(async () => ({
      ok: false as const,
      kind: "credentials" as const,
      message: "E-mail ou senha incorretos.",
    }));
    renderizar(onSignIn);

    expect(screen.getByText("CosturaOS")).toBeTruthy();
    expect(screen.getByText("v0.3.1")).toBeTruthy();

    const campoSenha = screen.getByLabelText("Senha") as HTMLInputElement;
    expect(campoSenha.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(campoSenha.type).toBe("text");

    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "teste@example.com" } });
    fireEvent.change(campoSenha, { target: { value: "errada" } });
    fireEvent.click(screen.getByRole("button", { name: "Entrar na oficina" }));

    expect((await screen.findByRole("alert")).textContent).toContain("E-mail ou senha incorretos.");
  });

  it("redireciona para /bancada e lembra o e-mail quando marcado", async () => {
    const onSignIn = vi.fn(async () => ({ ok: true as const }));
    renderizar(onSignIn);

    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "balcao@costuraos.test" } });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "segredo" } });
    fireEvent.click(screen.getByLabelText(/Lembrar meu e-mail/));
    fireEvent.click(screen.getByRole("button", { name: "Entrar na oficina" }));

    await waitFor(() => {
      expect(screen.getByText("Bancada carregada")).toBeTruthy();
    });
    expect(window.localStorage.getItem("costuraos:ultimo_email")).toBe("balcao@costuraos.test");
  });
});
