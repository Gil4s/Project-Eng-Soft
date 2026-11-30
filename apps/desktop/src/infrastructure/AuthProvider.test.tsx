// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth, type AuthContextValue } from "./authContext";
import { AuthProvider } from "./AuthProvider";

const auth = {
  getSession: vi.fn(async () => ({ data: { session: null }, error: null })),
  onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
  signUp: vi.fn(async () => ({
    data: { user: { identities: [{}] }, session: null },
    error: null,
  })),
};
const rpc = vi.fn(async () => ({ data: true, error: null }));

vi.mock("./supabase", () => ({
  isSupabaseConfigured: () => true,
  getSupabaseClient: () => ({ auth, rpc }),
}));

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

async function renderProvider(): Promise<() => AuthContextValue> {
  let ctx: AuthContextValue | null = null;
  function Probe() {
    ctx = useAuth();
    return null;
  }
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
  await waitFor(() => expect(ctx?.status).toBe("unauthenticated"));
  return () => ctx as unknown as AuthContextValue;
}

describe("AuthProvider.signUp", () => {
  const input = {
    name: " Maria ",
    email: " maria@example.com ",
    password: "senha-de-teste",
    inviteCode: " OFICINA-42 ",
  };

  it("envia o convite no cadastro para o banco autorizar a conta", async () => {
    const ctx = await renderProvider();

    const resultado = await ctx().signUp(input);

    expect(resultado).toEqual({ ok: true, needsEmailConfirmation: true });
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "maria@example.com",
      password: "senha-de-teste",
      options: { data: { nome: "Maria", convite: "OFICINA-42" } },
    });
  });

  it("não cria a conta quando o convite é recusado", async () => {
    rpc.mockResolvedValueOnce({ data: false, error: null });
    const ctx = await renderProvider();

    const resultado = await ctx().signUp(input);

    expect(resultado).toMatchObject({ ok: false, kind: "invite_invalid" });
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});
