import type { ReactNode } from "react";
import { useRef } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { AppRouteItem } from "./AppLayout";
import { cn } from "@/lib/utils";

interface Props {
  routes: (AppRouteItem & { element: ReactNode })[];
  board: ReactNode;
}

export function WorkshopPanels({ routes, board }: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const title = useRef<HTMLHeadingElement>(null);
  const panel = routes.find((route) => route.path === location.pathname && route.path !== "/bancada");
  const pedidos = panel?.path === "/pedidos" || panel?.path === "/historico";
  const amplo = pedidos || panel?.path === "/agenda";
  const ajustes = panel?.path === "/ajustes";
  const onBoard = location.pathname === "/bancada";
  const boardLocation = onBoard ? location : "/bancada";
  let redirect: string | undefined;
  if (location.pathname === "/orcamento") {
    redirect = "/pedidos" + location.search;
  } else if (location.pathname === "/entrega") {
    const search = new URLSearchParams(location.search);
    if (search.has("os")) search.set("retirada", "1");
    redirect = "/pedidos" + (search.size ? "?" + search.toString() : "");
  } else if (location.pathname === "/ordens") {
    const search = new URLSearchParams(location.search);
    search.set("abrirServico", "1");
    redirect = "/bancada?" + search.toString();
  } else if (!onBoard && !panel) {
    redirect = "/bancada";
  }
  return (
    <>
      <Routes location={boardLocation}>
        <Route path="/bancada" element={board} />
      </Routes>
      {redirect ? (
        <Navigate to={redirect} replace />
      ) : (
        panel && (
          <Dialog
            open
            onOpenChange={(open) => {
              if (!open) void navigate("/bancada", { replace: true });
            }}
          >
            <DialogContent
              initialFocus={title}
              finalFocus={() => {
                // Menus compactos são recolhidos quando o usuário escolhe um painel.
                const anchor = Array.from(document.querySelectorAll<HTMLElement>("header a")).find(
                  (link) =>
                    link.getAttribute("href")?.split("#").pop() === panel.path &&
                    link.getClientRects().length > 0,
                );
                return (
                  anchor ??
                  Array.from(
                    document.querySelectorAll<HTMLElement>(
                      'header a, [aria-label="Abrir menu de navegação"]',
                    ),
                  ).find((link) => link.getClientRects().length > 0)
                );
              }}
              className={cn(
                "workshop-panel flex max-w-none flex-col gap-0 overflow-hidden p-0 sm:max-w-none",
                ajustes
                  ? "max-h-[90dvh] w-[min(94vw,760px)]"
                  : "max-h-dvh max-sm:h-dvh max-sm:w-screen max-sm:rounded-none",
                !ajustes &&
                  (amplo
                    ? "h-[min(97dvh,1100px)] w-[min(98vw,1650px)]"
                    : "h-[min(90dvh,900px)] w-[min(96vw,1400px)]"),
              )}
            >
              <DialogHeader className="shrink-0 border-b border-border bg-card px-4 py-4 sm:px-6">
                <DialogTitle ref={title} tabIndex={-1} className="flex items-center gap-2 outline-none">
                  <panel.icon size={19} aria-hidden="true" />
                  {panel.label}
                </DialogTitle>
              </DialogHeader>
              <div
                key={panel.path}
                className={cn(
                  "workshop-panel-body flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-paper p-3 sm:p-5",
                  pedidos && "md:overflow-hidden",
                )}
              >
                {panel.element}
              </div>
            </DialogContent>
          </Dialog>
        )
      )}
    </>
  );
}
