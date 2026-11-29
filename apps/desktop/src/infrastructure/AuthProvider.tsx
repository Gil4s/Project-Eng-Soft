import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "unconfigured";

export type SignInResult =
  { ok: true } | { ok: false; kind: "credentials" | "network" | "rate_limit" | "unknown"; message: string };

export interface AuthContextValue {
  status: AuthStatus;
  userEmail: string | null;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function classificarErroLogin(erro: { message?: string; status?: number; code?: string }): SignInResult {
  const msg = (erro.message ?? "").toLowerCase();
  const code = (erro.code ?? "").toLowerCase();

  if (erro.status === 429 || code.includes("over_request_rate_limit") || msg.includes("rate limit")) {
    return {
      ok: false,
      kind: "rate_limit",
      message: "Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.",
    };
  }

  if (
    erro.status === 400 ||
    code === "invalid_credentials" ||
    msg.includes("invalid login credentials") ||
    msg.includes("email not confirmed")
  ) {
    return {
      ok: false,
      kind: "credentials",
      message: "E-mail ou senha incorretos. Confira os dados de acesso da oficina.",
    };
  }

  if (
    msg.includes("failed to fetch") ||
    msg.includes("network") ||
    msg.includes("timeout") ||
    (erro.status !== undefined && erro.status >= 500)
  ) {
    return {
      ok: false,
      kind: "network",
      message: "Não foi possível conectar ao servidor da oficina. Verifique a internet e tente novamente.",
    };
  }

  return {
    ok: false,
    kind: "unknown",
    message: "Não foi possível entrar agora. Tente novamente em instantes.",
  };
}

// Provedor único de autenticação: elimina condições de corrida entre signInWithPassword e onAuthStateChange.
export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [status, setStatus] = useState<AuthStatus>(configured ? "loading" : "unconfigured");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    let ativo = true;
    const client = getSupabaseClient();

    void client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!ativo) return;
        if (error) {
          setStatus("unauthenticated");
          setUserEmail(null);
          return;
        }
        const user = data.session?.user ?? null;
        setStatus(user ? "authenticated" : "unauthenticated");
        setUserEmail(user?.email ?? null);
      })
      .catch(() => {
        if (!ativo) return;
        setStatus("unauthenticated");
        setUserEmail(null);
      });

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      if (!ativo) return;
      const user = session?.user ?? null;
      setStatus(user ? "authenticated" : "unauthenticated");
      setUserEmail(user?.email ?? null);
    });

    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, [configured]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<SignInResult> => {
      if (!configured) {
        return {
          ok: false,
          kind: "network",
          message: "Banco de dados não configurado neste aplicativo.",
        };
      }

      try {
        const client = getSupabaseClient();
        const { data, error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          return classificarErroLogin(error);
        }

        const user = data.session?.user ?? data.user ?? null;
        if (!user) {
          return {
            ok: false,
            kind: "unknown",
            message: "Sessão não iniciada. Tente entrar novamente.",
          };
        }

        // Atualiza o estado imediatamente antes de resolver para a rota protegida liberar sem flicker.
        setUserEmail(user.email ?? null);
        setStatus("authenticated");
        return { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        return classificarErroLogin({ message });
      }
    },
    [configured],
  );

  const signOut = useCallback(async () => {
    if (!configured) return;
    try {
      await getSupabaseClient().auth.signOut();
    } finally {
      setUserEmail(null);
      setStatus("unauthenticated");
    }
  }, [configured]);

  return (
    <AuthContext.Provider value={{ status, userEmail, signIn, signOut }}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return ctx;
}
