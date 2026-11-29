import { useEffect, useState, type ReactNode } from "react";
import { LogOut, Menu, UserRound, X, type LucideIcon } from "lucide-react";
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
  onOpenUpdates?: () => void;
  children: ReactNode;
}

const SECTION_ORDER: AppRouteSection[] = ["Entrada", "Oficina", "Saída", "Acesso"];

// Layout base do app do balcão: sidebar fixa no desktop (lg+) e drawer responsivo em telas menores.
export function AppLayout({
  routes,
  headerActions,
  hideChrome = false,
  version,
  userEmail,
  onSignOut,
  onOpenUpdates,
  children,
}: AppLayoutProps) {
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const activeRoute = routes.find((route) => location.pathname === route.path);

  // Fecha o drawer com a tecla Escape.
  useEffect(() => {
    if (!menuAberto) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuAberto(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuAberto]);

  if (hideChrome) {
    return <main className="flex min-h-full flex-1 flex-col bg-paper text-ink">{children}</main>;
  }

  const sections = SECTION_ORDER.map((section) => ({
    name: section,
    items: routes.filter((route) => route.section === section),
  })).filter((group) => group.items.length > 0);

  const renderSidebar = (isDrawer: boolean) => (
    <>
      <div className="flex items-center justify-between gap-2.5 border-b border-white/10 px-4 py-4">
        <div className="flex items-center gap-2.5">
          <img
            src="/favicon.svg"
            alt=""
            aria-hidden="true"
            width={32}
            height={32}
            className="size-8 rounded-lg ring-1 ring-white/15"
          />
          <div className="flex flex-col">
            <span className="text-base leading-tight font-bold tracking-tight">CosturaOS</span>
            <span className="text-[11px] text-paper/70">Gestão da oficina</span>
          </div>
        </div>
        {isDrawer && (
          <button
            type="button"
            onClick={() => setMenuAberto(false)}
            aria-label="Fechar menu"
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-paper/80 transition-colors hover:bg-white/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>

      <nav
        aria-label={isDrawer ? "Navegação mobile" : "Navegação principal"}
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
                  onClick={() => setMenuAberto(false)}
                  className={({ isActive }) =>
                    cn(
                      "relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green",
                      isActive
                        ? "bg-white/15 font-semibold text-paper shadow-xs before:absolute before:top-1.5 before:bottom-1.5 before:left-0 before:w-1 before:rounded-r-full before:bg-green"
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

      <div className="flex flex-col gap-2.5 border-t border-white/10 px-4 py-3 text-xs text-paper/70">
        {userEmail && (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-white/8 px-2.5 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <UserRound aria-hidden="true" className="size-3.5 shrink-0 text-green" />
              <span className="truncate font-medium text-paper/95" title={userEmail}>
                {userEmail}
              </span>
            </div>
            {onSignOut && (
              <button
                type="button"
                onClick={() => {
                  setMenuAberto(false);
                  onSignOut();
                }}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium text-paper/85 transition-colors hover:bg-white/15 hover:text-paper focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none"
                aria-label="Sair da conta"
              >
                <LogOut aria-hidden="true" className="size-3.5" />
                <span>Sair</span>
              </button>
            )}
          </div>
        )}
        <div className="flex items-center justify-between px-1 text-[11px] text-paper/65">
          <span>Balcão · Desktop</span>
          {version &&
            (onOpenUpdates ? (
              <button
                type="button"
                onClick={() => {
                  setMenuAberto(false);
                  onOpenUpdates();
                }}
                className="cursor-pointer rounded px-1.5 py-0.5 font-mono text-[11px] text-paper/85 transition-colors hover:bg-white/15 hover:text-paper focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none"
                title="Abrir atualizações e sobre"
              >
                v{version}
              </button>
            ) : (
              <span className="font-mono">v{version}</span>
            ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="flex min-h-full flex-1 bg-paper text-ink print:bg-white">
      {/* Sidebar fixa em desktop (lg+) */}
      <aside className="sticky top-0 hidden h-screen max-h-full w-64 shrink-0 flex-col border-r border-navy/20 bg-navy text-paper lg:flex print:hidden">
        {renderSidebar(false)}
      </aside>

      {/* Drawer lateral em telas compactas (< lg) */}
      {menuAberto && (
        <div className="fixed inset-0 z-40 flex lg:hidden print:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMenuAberto(false)}
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
          />
          <aside className="relative z-50 flex h-full w-72 max-w-[85vw] flex-col bg-navy text-paper shadow-xl">
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card/95 px-4 py-2.5 backdrop-blur-xs sm:px-6 lg:px-8 print:hidden">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={menuAberto}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-navy transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:hidden"
            >
              <Menu aria-hidden="true" className="size-4" />
            </button>

            <div className="min-w-0">
              <h1 className="truncate text-base leading-tight font-bold text-navy sm:text-lg">
                {activeRoute?.label ?? "CosturaOS"}
              </h1>
              {activeRoute?.description && (
                <p className="hidden truncate text-xs text-muted-foreground sm:block">
                  {activeRoute.description}
                </p>
              )}
            </div>
          </div>

          {headerActions && <div className="flex shrink-0 items-center gap-2">{headerActions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:overflow-visible print:p-0">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
