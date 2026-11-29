// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthContext, type AuthContextValue } from "@/infrastructure/authContext";
import { RegisterPage } from "./RegisterPage";

afterEach(cleanup);

function renderWithAuth(overrides: Partial<AuthContextValue> = {}) {
  const ctx: AuthContextValue = {
    status: "unauthenticated",
    userEmail: null,
    signIn: vi.fn(async () => ({ ok: true as const })),
    signUp: vi.fn(async () => ({ ok: true as const, needsEmailConfirmation: true })),
    verifySignupCode: vi.fn(async () => ({ ok: true as const })),
    resendSignupCode: vi.fn(async () => ({ ok: true as const })),
    signOut: vi.fn(async () => undefined),
    ...overrides,
  };

  render(
    <AuthContext.Provider value={ctx}>
      <MemoryRouter initialEntries={["/cadastro"]}>
        <RegisterPage version="0.4.0" />
      </MemoryRouter>
    </AuthContext.Provider>,
  );

  return ctx;
}

describe("RegisterPage", () => {
  it("valida campos obrigatórios e divergência de senha antes de enviar", async () => {
    const ctx = renderWithAuth();

    fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Ana Paula" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "ana@oficina.com" } });
    fireEvent.change(screen.getByLabelText("Código de convite da oficina"), {
      target: { value: "COSTURA-2026" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "SenhaForte123" } });
    fireEvent.change(screen.getByLabelText("Confirmar senha"), { target: { value: "OutraSenha123" } });

    fireEvent.click(screen.getByRole("button", { name: "Criar conta e enviar e-mail" }));

    await waitFor(() => {
      expect(screen.getByText("As senhas não coincidem.")).toBeTruthy();
    });
    expect(ctx.signUp).not.toHaveBeenCalled();
  });

  it("cria conta com convite, abre etapa de código por e-mail e confirma OTP de 6 dígitos", async () => {
    const ctx = renderWithAuth();

    fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Ana Paula" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "ana@oficina.com" } });
    fireEvent.change(screen.getByLabelText("Código de convite da oficina"), {
      target: { value: "COSTURA-2026" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "SenhaForte123" } });
    fireEvent.change(screen.getByLabelText("Confirmar senha"), {
      target: { value: "SenhaForte123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Criar conta e enviar e-mail" }));

    await waitFor(() => {
      expect(screen.getByText("Confirme seu e-mail")).toBeTruthy();
    });
    expect(ctx.signUp).toHaveBeenCalledWith({
      name: "Ana Paula",
      email: "ana@oficina.com",
      inviteCode: "COSTURA-2026",
      password: "SenhaForte123",
    });

    fireEvent.change(screen.getByLabelText("Código de confirmação (6 dígitos)"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar conta e entrar" }));

    await waitFor(() => {
      expect(ctx.verifySignupCode).toHaveBeenCalledWith("ana@oficina.com", "123456");
    });
  });

  it("exibe erro claro quando o código de convite é recusado", async () => {
    renderWithAuth({
      signUp: vi.fn(async () => ({
        ok: false as const,
        kind: "invite_invalid" as const,
        message: "Código de convite inválido.",
      })),
    });

    fireEvent.change(screen.getByLabelText("Nome completo"), { target: { value: "Ana Paula" } });
    fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "ana@oficina.com" } });
    fireEvent.change(screen.getByLabelText("Código de convite da oficina"), {
      target: { value: "ERRADO" },
    });
    fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "SenhaForte123" } });
    fireEvent.change(screen.getByLabelText("Confirmar senha"), {
      target: { value: "SenhaForte123" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Criar conta e enviar e-mail" }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain("Código de convite inválido.");
    });
  });
});
