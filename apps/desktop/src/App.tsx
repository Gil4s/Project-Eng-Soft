import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { Toaster } from "@/components/ui/sonner";
import { LoginPage } from "@/features/login/LoginPage";
import { AuthProvider } from "@/infrastructure/AuthProvider";
import { useAuth } from "@/infrastructure/authContext";
import { getSupabaseClient, isSupabaseConfigured } from "@/infrastructure/supabase";
import { checkForUpdates } from "@/infrastructure/updater";
import { routes } from "@/routes";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      refetchOnWindowFocus: false,
    },
  },
});

// Escuta mudanças em tempo real na tabela ordens_servico (RF08) e atualiza as telas abertas.
function RealtimeOrdensSync({ ativo }: { ativo: boolean }) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!ativo || !isSupabaseConfigured()) return;

    const client = getSupabaseClient();
    const canal = client
      .channel("costuraos-ordens-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "ordens_servico" }, () => {
        void qc.invalidateQueries({ queryKey: ["bancada"] });
        void qc.invalidateQueries({ queryKey: ["orcamento"] });
        void qc.invalidateQueries({ queryKey: ["entrega"] });
        void qc.invalidateQueries({ queryKey: ["agenda"] });
        void qc.invalidateQueries({ queryKey: ["ordens", "lotacao"] });
      })
      .subscribe();

    return () => {
      void client.removeChannel(canal);
    };
  }, [ativo, qc]);

  return null;
}

function AppShell() {
  const { status, userEmail, signOut } = useAuth();
  const qc = useQueryClient();

  async function handleSignOut() {
    await signOut();
    qc.clear();
    toast.info("Sessão encerrada.");
  }

  if (status === "loading") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper text-sm text-muted-foreground">
        <LoaderCircle
          className="size-6 animate-spin text-navy motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>Verificando sessão da oficina…</span>
      </main>
    );
  }

  if (status === "unconfigured") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper p-6 text-ink">
        <div className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 shadow-xs">
          <p className="font-semibold">Banco de dados não configurado</p>
          <p className="mt-1">
            Copie <code>apps/desktop/.env.example</code> para <code>apps/desktop/.env</code> e preencha{" "}
            <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>.
          </p>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return (
      <AppLayout routes={routes} hideChrome>
        <Routes>
          <Route path="/login" element={<LoginPage version={__APP_VERSION__} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppLayout>
    );
  }

  const rotasAutenticadas = routes.filter((route) => route.path !== "/login");

  return (
    <>
      <RealtimeOrdensSync ativo />
      <AppLayout
        routes={rotasAutenticadas}
        version={__APP_VERSION__}
        userEmail={userEmail}
        onSignOut={() => {
          void handleSignOut();
        }}
      >
        <Routes>
          {rotasAutenticadas.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
          <Route path="/login" element={<Navigate to="/bancada" replace />} />
          <Route path="*" element={<Navigate to="/bancada" replace />} />
        </Routes>
      </AppLayout>
    </>
  );
}

// HashRouter porque o app instalado é servido pelo Tauri sem servidor de rotas.
export default function App() {
  useEffect(() => {
    void checkForUpdates();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HashRouter>
          <AppShell />
          <Toaster position="top-right" richColors closeButton />
        </HashRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
