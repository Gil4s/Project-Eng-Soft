import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { HashRouter, Navigate, NavLink, Route, Routes } from "react-router";
import { cn } from "@/lib/utils";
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
        <div className="flex min-h-screen">
          <nav className="flex w-56 flex-col gap-1 bg-navy p-4 text-paper">
            <p className="mb-4 text-lg font-bold">CosturaOS</p>
            {routes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  cn("rounded px-3 py-2 hover:bg-white/10", isActive && "bg-white/15 font-semibold")
                }
              >
                {route.label}
              </NavLink>
            ))}
            <p className="mt-auto pt-4 text-xs text-paper/70">Versão {__APP_VERSION__}</p>
          </nav>
          <main className="flex-1 p-8">
            <Routes>
              {routes.map((route) => (
                <Route key={route.path} path={route.path} element={route.element} />
              ))}
              <Route path="*" element={<Navigate to="/bancada" replace />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </QueryClientProvider>
  );
}
