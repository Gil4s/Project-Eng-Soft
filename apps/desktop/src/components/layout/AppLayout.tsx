import { LogOut, Menu, UserRound, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { NavLink } from "react-router";
import { cn } from "@/lib/utils";
import "./OperationalTopbar.css";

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
  summarySlot?: ReactNode;
  hideChrome?: boolean;
  version?: string;
  userEmail?: string | null;
  onSignOut?: () => void;
  onOpenUpdates?: () => void;
  children: ReactNode;
}

const operationalPaths = ["/bancada", "/clientes", "/maquinas", "/pedidos", "/historico"];
const configurationPaths = ["/servicos", "/ajustes"];

function PanelLink({ route, onClick }: { route: AppRouteItem; onClick?: () => void }) {
  const Icon = route.icon;
  return (
    <NavLink
      to={route.path}
      title={route.description}
      aria-haspopup={route.path === "/bancada" ? undefined : "dialog"}
      onClick={onClick}
      className={({ isActive }) => cn("workshop-nav-link", isActive && "is-active")}
    >
      <Icon aria-hidden="true" size={18} />
      {route.label}
    </NavLink>
  );
}

export function AppLayout({
  routes,
  headerActions,
  summarySlot,
  hideChrome,
  version,
  userEmail,
  onSignOut,
  onOpenUpdates,
  children,
}: AppLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const configuration = configurationPaths.flatMap((path) => routes.filter((route) => route.path === path));
  const primary = operationalPaths.flatMap((path) => routes.filter((route) => route.path === path));

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  if (hideChrome) {
    return (
      <main className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto bg-paper text-ink">
        {children}
      </main>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-visible bg-paper text-ink print:h-auto print:overflow-visible">
      <header className="costura-topbar-wrap z-30 shrink-0 print:hidden">
        <div className="costura-topbar-rail">
          <div className="costura-topbar-wing costura-topbar-wing-left">
            <nav aria-label="Navegação principal" className="hidden items-center gap-1 lg:flex">
              {primary.map((route) => (
                <PanelLink key={route.path} route={route} />
              ))}
            </nav>
            <div className="flex items-center gap-2 lg:hidden">
              <button
                ref={menuButton}
                type="button"
                className="workshop-nav-link"
                aria-controls="workshop-menu"
                aria-label="Abrir menu de navegação"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <span className="hidden text-sm font-semibold text-paper sm:inline">CosturaOS</span>
            </div>
          </div>

          <div className="costura-topbar-center">{summarySlot}</div>

          <div className="costura-topbar-wing costura-topbar-wing-right">
            <nav aria-label="Configuração" className="hidden items-center gap-1 lg:flex">
              {configuration.map((route) => (
                <PanelLink key={route.path} route={route} />
              ))}
            </nav>
            <div className="hidden items-center sm:flex">{headerActions}</div>
            {userEmail && (
              <span
                title={userEmail}
                className="hidden min-w-0 max-w-32 items-center gap-1.5 px-2 text-xs text-paper/85 xl:flex"
              >
                <UserRound aria-hidden="true" size={14} className="shrink-0" />
                <span className="truncate">{userEmail}</span>
              </span>
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="workshop-nav-link"
                aria-label="Sair da conta"
              >
                <LogOut size={18} aria-hidden="true" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
          </div>
        </div>
        {menuOpen && (
          <div className="absolute inset-x-0 top-full lg:hidden">
            <div
              aria-hidden="true"
              className="fixed inset-0 -z-10 bg-ink/35"
              onClick={() => setMenuOpen(false)}
            />
            <nav
              id="workshop-menu"
              aria-label="Navegação mobile"
              className="mx-2 rounded-xl bg-navy p-3 text-paper shadow-xl"
            >
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
                <span className="text-sm font-semibold">Menu da oficina</span>
                <button
                  type="button"
                  aria-label="Fechar menu"
                  className="workshop-nav-link"
                  onClick={() => {
                    setMenuOpen(false);
                    menuButton.current?.focus();
                  }}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {[...primary, ...configuration].map((route) => (
                  <PanelLink key={route.path} route={route} onClick={() => setMenuOpen(false)} />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                <div className="sm:hidden">{headerActions}</div>
                {version && onOpenUpdates && (
                  <button
                    className="rounded-lg px-3 py-2 text-xs focus-visible:ring-2"
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenUpdates();
                    }}
                  >
                    Versão {version}
                  </button>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
      <h1 className="sr-only">Bancada</h1>
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 pt-2 pb-3 sm:px-4 print:overflow-visible print:p-0">
        {children}
      </main>
    </div>
  );
}
