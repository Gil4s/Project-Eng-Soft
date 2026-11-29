import { createContext, useContext } from "react";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "unconfigured";

export type SignInResult =
  { ok: true } | { ok: false; kind: "credentials" | "network" | "rate_limit" | "unknown"; message: string };

export interface AuthContextValue {
  status: AuthStatus;
  userEmail: string | null;
  signIn: (email: string, password: string) => Promise<SignInResult>;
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
