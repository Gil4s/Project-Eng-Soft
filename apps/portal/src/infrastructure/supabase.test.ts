import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { portalAuthGateway } from "./supabase";

const auth = {
  signUp: vi.fn(async () => ({
    data: { user: { identities: [{}] }, session: null },
    error: null,
  })),
};
const rpc = vi.fn(async () => ({ data: true, error: null }));

vi.mock("@costuraos/shared", () => ({
  createSupabaseClient: () => ({ auth, rpc }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("VITE_SUPABASE_URL", "https://exemplo.supabase.co");
  vi.stubEnv("VITE_SUPABASE_ANON_KEY", "chave-de-teste");
});
afterEach(() => vi.unstubAllEnvs());

describe("portalAuthGateway.signUp", () => {
  const input = {
    name: " Maria ",
    email: " maria@example.com ",
    password: "senha-de-teste",
    inviteCode: " OFICINA-42 ",
  };

  it("envia o convite no cadastro para o banco autorizar a conta", async () => {
    const resultado = await portalAuthGateway.signUp(input);

    expect(resultado).toEqual({ ok: true, needsEmailConfirmation: true });
    expect(auth.signUp).toHaveBeenCalledWith({
      email: "maria@example.com",
      password: "senha-de-teste",
      options: { data: { nome: "Maria", convite: "OFICINA-42" } },
    });
  });

  it("não cria a conta quando o convite é recusado", async () => {
    rpc.mockResolvedValueOnce({ data: false, error: null });

    const resultado = await portalAuthGateway.signUp(input);

    expect(resultado.ok).toBe(false);
    expect(auth.signUp).not.toHaveBeenCalled();
  });
});
