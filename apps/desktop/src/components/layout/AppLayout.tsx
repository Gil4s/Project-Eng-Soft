import type { ReactNode } from "react";
import { LogOut, type LucideIcon } from "lucide-react";
import { NavLink, useLocation } from "react-router";
import { cn } from "@/lib/utils";

export type AppRouteSection = "Entrada" | "Oficina" | "Saída" | "Acesso";

export interface AppRouteItem {
  path: string;
  label: string;
  description: string;
  section: AppRouteSection;
  icon: LucideIcon;
}

interface AppLayoutProps {
  routes: AppRouteItem[];
  headerActions?: ReactNode;
  hideChrome?: boolean;
  version?: string;
  userEmail?: string | null;
  onSignOut?: () => void;
  children: ReactNode;
}

const SECTION_ORDER: AppRouteSection[] = ["Entrada", "Oficina", "Saída", "Acesso"];

// Layout base do app do balcão: menu lateral + cabeçalho com a paleta da UFERSA.
export function AppLayout({
  routes,
  headerActions,
  hideChrome = false,
  version,
  userEmail,
  onSignOut,
  children,
}: AppLayoutProps) {
  const location = useLocation();
  const activeRoute = routes.find((route) => location.pathname === route.path);

  if (hideChrome) {
    return <main className="min-h-screen bg-paper text-ink">{children}</main>;
  }

  const sections = SECTION_ORDER.map((section) => ({
    name: section,
    items: routes.filter((route) => route.section === section),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex min-h-screen bg-paper text-ink print:bg-white">
      <aside className="flex w-60 shrink-0 flex-col border-r border-navy/20 bg-navy text-paper print:hidden">
        <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-4">
          <span aria-hidden="true" className="h-7 w-1.5 rounded-full bg-green" />
          <div className="flex flex-col">
            <span className="text-base leading-tight font-bold tracking-tight">CosturaOS</span>
            <span className="text-xs text-paper/70">Gestão da oficina</span>
          </div>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
        >
          {sections.map((section) => (
            <div key={section.name} className="flex flex-col gap-1">
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-paper/55 uppercase">
                {section.name}
              </p>
              {section.items.map((route) => {
                const Icon = route.icon;
                return (
                  <NavLink
                    key={route.path}
                    to={route.path}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green",
                        isActive
                          ? "bg-white/15 font-semibold text-paper shadow-xs"
                          : "text-paper/80 hover:bg-white/10 hover:text-paper",
                      )
                    }
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span className="truncate">{route.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="flex flex-col gap-2 border-t border-white/10 px-4 py-3 text-xs text-paper/70">
          {userEmail && (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-paper/90" title={userEmail}>
                {userEmail}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs font-medium text-paper/80 transition-colors hover:bg-white/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none"
                  aria-label="Sair da conta"
                >
                  <LogOut aria-hidden="true" className="size-3.5" />
                  <span>Sair</span>
                </button>
              )}
            </div>
          )}
          <div className="px-1 text-paper/60">Balcão · Desktop{version ? ` · v${version}` : ""}</div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-card px-6 lg:px-8 print:hidden">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-navy">{activeRoute?.label ?? "CosturaOS"}</h1>
            {activeRoute?.description && (
              <p className="truncate text-xs text-muted-foreground">{activeRoute.description}</p>
            )}
          </div>
          {headerActions && <div className="flex shrink-0 items-center gap-2">{headerActions}</div>}
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 print:overflow-visible print:p-0">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
