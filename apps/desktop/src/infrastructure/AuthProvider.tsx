import { useCallback, useEffect, useState, type ReactNode } from "react";
import { markWhatsNewAsSeen } from "@/application/releaseNotes";
import {
  AuthContext,
  type AuthStatus,
  type SignInResult,
  type SignUpInput,
  type SignUpResult,
  type VerifySignupResult,
} from "./authContext";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

interface AuthErrorLike {
  message?: string;
  status?: number;
  code?: string;
}

function isNetworkFailure(erro: AuthErrorLike): boolean {
  const msg = (erro.message ?? "").toLowerCase();
  return (
    msg.includes("failed to fetch") ||
    msg.includes("network") ||
    msg.includes("timeout") ||
    (erro.status !== undefined && erro.status >= 500)
  );
}

function isRateLimited(erro: AuthErrorLike): boolean {
  const msg = (erro.message ?? "").toLowerCase();
  const code = (erro.code ?? "").toLowerCase();
  return (
    erro.status === 429 ||
    code.includes("rate_limit") ||
    msg.includes("rate limit") ||
    msg.includes("security purposes")
  );
}

function classificarErroLogin(erro: AuthErrorLike): SignInResult {
  const msg = (erro.message ?? "").toLowerCase();
  const code = (erro.code ?? "").toLowerCase();

  if (isRateLimited(erro)) {
    return {
      ok: false,
      kind: "rate_limit",
      message: "Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.",
    };
  }

  if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
    return {
      ok: false,
      kind: "email_unconfirmed",
      message:
        "Seu e-mail ainda não foi confirmado. Abra a mensagem enviada à sua caixa de entrada ou conclua a confirmação pelo cadastro.",
    };
  }

  if (erro.status === 400 || code === "invalid_credentials" || msg.includes("invalid login credentials")) {
    return {
      ok: false,
      kind: "credentials",
      message: "E-mail ou senha incorretos. Confira os dados de acesso da oficina.",
    };
  }

  if (isNetworkFailure(erro)) {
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

function classificarErroCadastro(erro: AuthErrorLike): SignUpResult {
  const msg = (erro.message ?? "").toLowerCase();
  const code = (erro.code ?? "").toLowerCase();

  if (isRateLimited(erro)) {
    return {
      ok: false,
      kind: "rate_limit",
      message:
        "Limite temporário de envio de e-mails atingido. Aguarde alguns minutos ou configure um SMTP dedicado no painel do Supabase.",
    };
  }

  if (
    code === "signup_disabled" ||
    msg.includes("signups not allowed") ||
    msg.includes("signup is disabled")
  ) {
    return {
      ok: false,
      kind: "signup_disabled",
      message:
        "O cadastro de novas contas está desativado no servidor. Peça ao gestor para habilitar o cadastro no painel de autenticação.",
    };
  }

  if (
    code === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("already exists")
  ) {
    return {
      ok: false,
      kind: "email_exists",
      message: "Já existe uma conta cadastrada com este e-mail. Volte para o login para entrar.",
    };
  }

  if (code === "weak_password" || msg.includes("password should be")) {
    return {
      ok: false,
      kind: "weak_password",
      message: "Escolha uma senha mais forte com pelo menos 8 caracteres.",
    };
  }

  if (isNetworkFailure(erro)) {
    return {
      ok: false,
      kind: "network",
      message: "Não foi possível conectar ao servidor da oficina. Verifique a internet e tente novamente.",
    };
  }

  return {
    ok: false,
    kind: "unknown",
    message: "Não foi possível concluir o cadastro agora. Tente novamente em instantes.",
  };
}

function classificarErroOtp(erro: AuthErrorLike): VerifySignupResult {
  const msg = (erro.message ?? "").toLowerCase();
  const code = (erro.code ?? "").toLowerCase();

  if (isRateLimited(erro)) {
    return {
      ok: false,
      kind: "rate_limit",
      message: "Muitas tentativas ou envios seguidos. Aguarde um minuto e tente novamente.",
    };
  }

  if (
    code === "otp_expired" ||
    msg.includes("expired") ||
    msg.includes("invalid") ||
    erro.status === 400 ||
    erro.status === 403
  ) {
    return {
      ok: false,
      kind: "invalid_code",
      message: "Código inválido ou expirado. Confira o e-mail recebido ou solicite um novo envio.",
    };
  }

  if (isNetworkFailure(erro)) {
    return {
      ok: false,
      kind: "network",
      message: "Sem conexão com o servidor. Verifique a internet e tente novamente.",
    };
  }

  return {
    ok: false,
    kind: "unknown",
    message: "Não foi possível validar o código agora. Tente novamente em instantes.",
  };
}

// Provedor único de autenticação: elimina condições de corrida entre signIn/signUp e onAuthStateChange.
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

  const signUp = useCallback(
    async (input: SignUpInput): Promise<SignUpResult> => {
      if (!configured) {
        return {
          ok: false,
          kind: "network",
          message: "Banco de dados não configurado neste aplicativo.",
        };
      }

      try {
        const client = getSupabaseClient();
        const { data: conviteValido, error: conviteErro } = await client.rpc("validar_convite_cadastro", {
          p_codigo: input.inviteCode.trim(),
        });

        if (conviteErro) {
          return classificarErroCadastro(conviteErro);
        }

        if (!conviteValido) {
          return {
            ok: false,
            kind: "invite_invalid",
            message:
              "Código de convite inválido ou limite de tentativas excedido. Solicite o código atualizado ao gestor da oficina.",
          };
        }

        const { data, error } = await client.auth.signUp({
          email: input.email.trim(),
          password: input.password,
          options: {
            data: {
              nome: input.name.trim(),
              // O banco confere o convite e autoriza a conta; sem ele, a conta não acessa nada.
              convite: input.inviteCode.trim(),
            },
          },
        });

        if (error) {
          return classificarErroCadastro(error);
        }

        // Quando a confirmação de e-mail está ativa e o e-mail já existe, o Supabase retorna identities vazio.
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return {
            ok: false,
            kind: "email_exists",
            message: "Já existe uma conta cadastrada com este e-mail. Volte para o login para entrar.",
          };
        }

        if (data.session?.user) {
          markWhatsNewAsSeen(__APP_VERSION__);
          setUserEmail(data.session.user.email ?? null);
          setStatus("authenticated");
          return { ok: true, needsEmailConfirmation: false };
        }

        return { ok: true, needsEmailConfirmation: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        return classificarErroCadastro({ message });
      }
    },
    [configured],
  );

  const verifySignupCode = useCallback(
    async (email: string, code: string): Promise<VerifySignupResult> => {
      if (!configured) {
        return {
          ok: false,
          kind: "network",
          message: "Banco de dados não configurado neste aplicativo.",
        };
      }

      try {
        const client = getSupabaseClient();
        const { data, error } = await client.auth.verifyOtp({
          email: email.trim(),
          token: code.trim(),
          type: "signup",
        });

        if (error) {
          return classificarErroOtp(error);
        }

        const user = data.session?.user ?? data.user ?? null;
        if (user) {
          markWhatsNewAsSeen(__APP_VERSION__);
          setUserEmail(user.email ?? null);
          setStatus("authenticated");
        }
        return { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        return classificarErroOtp({ message });
      }
    },
    [configured],
  );

  const resendSignupCode = useCallback(
    async (email: string): Promise<VerifySignupResult> => {
      if (!configured) {
        return {
          ok: false,
          kind: "network",
          message: "Banco de dados não configurado neste aplicativo.",
        };
      }

      try {
        const client = getSupabaseClient();
        const { error } = await client.auth.resend({
          type: "signup",
          email: email.trim(),
        });

        if (error) {
          return classificarErroOtp(error);
        }

        return { ok: true };
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        return classificarErroOtp({ message });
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
    <AuthContext.Provider
      value={{ status, userEmail, signIn, signUp, verifySignupCode, resendSignupCode, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}
