import { useEffect, useState } from "react";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase";

export interface AuthSessionState {
  status: "loading" | "authenticated" | "unauthenticated" | "unconfigured";
  userEmail: string | null;
  signOut: () => Promise<void>;
}

// Mantém a sessão do Supabase sincronizada no app desktop (RF01 / RLS).
export function useAuthSession(): AuthSessionState {
  const configured = isSupabaseConfigured();
  const [status, setStatus] = useState<AuthSessionState["status"]>(configured ? "loading" : "unconfigured");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) return;
    let ativo = true;
    const client = getSupabaseClient();

    void client.auth
      .getSession()
      .then(({ data }) => {
        if (!ativo) return;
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

  async function signOut() {
    if (!configured) return;
    await getSupabaseClient().auth.signOut();
  }

  return { status, userEmail, signOut };
}
