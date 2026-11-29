import { createContext, useContext } from "react";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "unconfigured";

export type SignInResult =
  | { ok: true }
  | {
      ok: false;
      kind: "credentials" | "email_unconfirmed" | "network" | "rate_limit" | "unknown";
      message: string;
    };

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  inviteCode: string;
}

export type SignUpResult =
  | { ok: true; needsEmailConfirmation: boolean }
  | {
      ok: false;
      kind:
        | "invite_invalid"
        | "email_exists"
        | "signup_disabled"
        | "weak_password"
        | "rate_limit"
        | "network"
        | "unknown";
      message: string;
    };

export type VerifySignupResult =
  | { ok: true }
  | {
      ok: false;
      kind: "invalid_code" | "rate_limit" | "network" | "unknown";
      message: string;
    };

export interface AuthContextValue {
  status: AuthStatus;
  userEmail: string | null;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signUp: (input: SignUpInput) => Promise<SignUpResult>;
  verifySignupCode: (email: string, code: string) => Promise<VerifySignupResult>;
  resendSignupCode: (email: string) => Promise<VerifySignupResult>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return ctx;
}
