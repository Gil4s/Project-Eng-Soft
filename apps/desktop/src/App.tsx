import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { isTauri } from "@tauri-apps/api/core";
import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { toast } from "sonner";
import { AppLayout } from "@/components/layout/AppLayout";
import { WorkshopCalendar } from "@/components/layout/WorkshopCalendar";
import { WorkshopPanels } from "@/components/layout/WorkshopPanels";
import { BancadaPage } from "@/features/bancada/BancadaPage";
import type { OrdemAbertaResumo } from "@/features/ordens/ordens.gateway";
import { Toaster } from "@/components/ui/sonner";
import { WindowFrame } from "@/components/window/WindowFrame";
import { LoginPage } from "@/features/login/LoginPage";
import { RegisterPage } from "@/features/login/RegisterPage";
import { SimuladorButton } from "@/features/simulador/SimuladorButton";
import { SIMULADOR_DISPONIVEL } from "@/features/simulador/simulador.config";
import { UpdateAvailableDialog } from "@/features/updates/UpdateAvailableDialog";
import { UpdateIndicator } from "@/features/updates/UpdateIndicator";
import { UpdateProvider } from "@/features/updates/UpdateProvider";
import { UpdatesAndAboutDialog } from "@/features/updates/UpdatesAndAboutDialog";
import { WhatsNewDialog } from "@/features/updates/WhatsNewDialog";
import { useUpdates } from "@/features/updates/updateContext";
import { AuthProvider } from "@/infrastructure/AuthProvider";
import { useAuth } from "@/infrastructure/authContext";
import { getSupabaseClient, isSupabaseConfigured } from "@/infrastructure/supabase";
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
function RealtimeOrdensSync({ onReceived }: { onReceived: (id: string) => void }) {
  const qc = useQueryClient();

  useEffect(() => {
    const seen = new Set<string>();
    function received(id: unknown) {
      if (typeof id !== "string" || seen.has(id)) return;
      seen.add(id);
      onReceived(id);
    }

    const unsubscribe = qc.getMutationCache().subscribe((event) => {
      if (event.type !== "updated" || event.action.type !== "success") return;
      const key = event.mutation.options.mutationKey;
      if (key?.[0] === "ordens" && key[1] === "abrir") {
        const result = event.mutation.state.data as OrdemAbertaResumo;
        received(result.ordem.id);
      }
    });

    if (!isSupabaseConfigured()) return unsubscribe;

    const client = getSupabaseClient();
    const canal = client
      .channel("costuraos-ordens-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "ordens_servico" }, (payload) => {
        if (payload.eventType === "INSERT") received(payload.new.id);
        void qc.invalidateQueries({ queryKey: ["pedidos"] });
        void qc.invalidateQueries({ queryKey: ["bancada"] });
        void qc.invalidateQueries({ queryKey: ["orcamento"] });
        void qc.invalidateQueries({ queryKey: ["entrega"] });
        void qc.invalidateQueries({ queryKey: ["agenda"] });
        void qc.invalidateQueries({ queryKey: ["ordens", "lotacao"] });
      })
      .subscribe();

    return () => {
      unsubscribe();
      void client.removeChannel(canal);
    };
  }, [onReceived, qc]);

  return null;
}

function useWindowContextLabel(): string {
  const location = useLocation();
  if (location.pathname === "/cadastro") return "Criar conta";
  const found = routes.find((route) => route.path === location.pathname);
  return found?.label ?? "CosturaOS";
}

function AppShell() {
  const { status, userEmail, signOut } = useAuth();
  const { openPanel } = useUpdates();
  const qc = useQueryClient();
  const contextLabel = useWindowContextLabel();
  const runningInTauri = isTauri();
  const [receivedId, setReceivedId] = useState<string | null>(null);

  async function handleSignOut() {
    await signOut();
    qc.clear();
    setReceivedId(null);
    toast.info("Sessão encerrada.");
  }

  let content: React.ReactNode;

  if (status === "loading") {
    content = (
      <main className="flex min-h-full flex-1 flex-col items-center justify-center gap-3 bg-paper text-sm text-muted-foreground">
        <LoaderCircle
          className="size-6 animate-spin text-navy motion-reduce:animate-none"
          aria-hidden="true"
        />
        <span>Verificando sessão da oficina…</span>
      </main>
    );
  } else if (status === "unconfigured") {
    content = (
      <main className="flex min-h-full flex-1 items-center justify-center bg-paper p-6 text-ink">
        <div className="max-w-md rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 shadow-xs">
          <p className="font-semibold">Banco de dados não configurado</p>
          <p className="mt-1">
            Copie <code>apps/desktop/.env.example</code> para <code>apps/desktop/.env</code> e preencha{" "}
            <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code>.
          </p>
        </div>
      </main>
    );
  } else if (status === "unauthenticated") {
    content = (
      <AppLayout routes={routes} hideChrome>
        <Routes>
          <Route path="/login" element={<LoginPage version={__APP_VERSION__} />} />
          <Route path="/cadastro" element={<RegisterPage version={__APP_VERSION__} />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AppLayout>
    );
  } else {
    const rotasAutenticadas = routes.filter((route) => route.path !== "/login");
    content = (
      <>
        <RealtimeOrdensSync onReceived={setReceivedId} />
        <AppLayout
          routes={rotasAutenticadas}
          version={__APP_VERSION__}
          userEmail={userEmail}
          summarySlot={<WorkshopCalendar receivedId={receivedId} />}
          onOpenUpdates={openPanel}
          headerActions={
            !runningInTauri ? (
              <div className="flex items-center gap-1.5">
                {SIMULADOR_DISPONIVEL && <SimuladorButton />}
                <UpdateIndicator variant="titlebar" />
              </div>
            ) : undefined
          }
          onSignOut={() => {
            void handleSignOut();
          }}
        >
          <WorkshopPanels routes={rotasAutenticadas} board={<BancadaPage />} />
        </AppLayout>
      </>
    );
  }

  const authenticated = status === "authenticated";

  return (
    <WindowFrame
      version={__APP_VERSION__}
      contextLabel={contextLabel}
      calendarDocked={authenticated}
      onOpenAbout={openPanel}
      titlebarActions={
        <>
          {SIMULADOR_DISPONIVEL && authenticated && <SimuladorButton />}
          <UpdateIndicator variant="titlebar" />
        </>
      }
    >
      {content}
      <UpdateAvailableDialog authenticated={authenticated} />
      <UpdatesAndAboutDialog />
      <WhatsNewDialog version={__APP_VERSION__} authenticated={authenticated} />
    </WindowFrame>
  );
}

// HashRouter porque o app instalado é servido pelo Tauri sem servidor de rotas.
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UpdateProvider version={__APP_VERSION__}>
        <AuthProvider>
          <HashRouter>
            <AppShell />
            <Toaster position="top-right" richColors closeButton />
          </HashRouter>
        </AuthProvider>
      </UpdateProvider>
    </QueryClientProvider>
  );
}
