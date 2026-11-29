import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { Toaster } from "@/components/ui/sonner";
import { checkForUpdates } from "@/infrastructure/updater";
import { routes } from "@/routes";

const queryClient = new QueryClient();

// HashRouter porque o app instalado é servido pelo Tauri sem servidor de rotas.
export default function App() {
  useEffect(() => {
    void checkForUpdates();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <AppLayout routes={routes} version={__APP_VERSION__}>
          <Routes>
            {routes.map((route) => (
              <Route key={route.path} path={route.path} element={route.element} />
            ))}
            <Route path="*" element={<Navigate to="/bancada" replace />} />
          </Routes>
        </AppLayout>
        <Toaster position="top-right" />
      </HashRouter>
    </QueryClientProvider>
  );
}
