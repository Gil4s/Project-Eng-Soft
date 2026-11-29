import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronDown,
  FolderKanban,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { NavLink, useLocation } from "react-router";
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

const PRIMARY_PATHS = ["/bancada", "/ordens", "/orcamento", "/entrega", "/agenda"] as const;
const REGISTRY_PATHS = ["/clientes", "/maquinas"] as const;
const SETTINGS_PATH = "/servicos";

const SHORT_LABELS: Record<string, string> = {
  "/bancada": "Bancada",
  "/ordens": "Abrir OS",
  "/orcamento": "Orçamento",
  "/entrega": "Entrega",
  "/agenda": "Agenda",
  "/clientes": "Clientes",
  "/maquinas": "Máquinas",
  "/servicos": "Ajustes",
};

function shortLabel(route: AppRouteItem): string {
  return SHORT_LABELS[route.path] ?? route.label;
}

function compactEmail(email: string): string {
  const at = email.indexOf("@");
  if (at > 0 && email.length > 22) return email.slice(0, at);
  return email;
}

/**
 * Layout principal do balcão do CosturaOS:
 * barra superior operacional escura ancorada no topo (liberando 100% da largura horizontal para a
 * bancada e tabelas), com fluxo principal à esquerda, resumo ao vivo no centro e controles à direita.
 */
export function AppLayout({
  routes,
  headerActions,
  summarySlot,
  hideChrome = false,
  version,
  userEmail,
  onSignOut,
  onOpenUpdates,
  children,
}: AppLayoutProps) {
  const location = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);
  const [cadastrosAberto, setCadastrosAberto] = useState(false);
  const cadastrosRef = useRef<HTMLDivElement>(null);

  const activeRoute = routes.find((route) => location.pathname === route.path);

  useEffect(() => {
    if (!menuAberto && !cadastrosAberto) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuAberto(false);
        setCadastrosAberto(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuAberto, cadastrosAberto]);

  useEffect(() => {
    if (!cadastrosAberto) return;
    function onPointerDown(event: MouseEvent) {
      if (cadastrosRef.current && !cadastrosRef.current.contains(event.target as Node)) {
        setCadastrosAberto(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [cadastrosAberto]);

  if (hideChrome) {
    return (
      <main className="flex h-full min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain bg-paper text-ink">
        {children}
      </main>
    );
  }

  const byPath = new Map(routes.map((r) => [r.path, r]));
  const primaryRoutes = PRIMARY_PATHS.map((p) => byPath.get(p)).filter(
    (r): r is AppRouteItem => r !== undefined,
  );
  const registryRoutes = REGISTRY_PATHS.map((p) => byPath.get(p)).filter(
    (r): r is AppRouteItem => r !== undefined,
  );
  const settingsRoute = byPath.get(SETTINGS_PATH);

  // Qualquer rota fora dos grupos conhecidos continua acessível na barra principal.
  const knownPaths = new Set<string>([...PRIMARY_PATHS, ...REGISTRY_PATHS, SETTINGS_PATH]);
  const extraRoutes = routes.filter((r) => !knownPaths.has(r.path));
  const topTabs = [...primaryRoutes, ...extraRoutes];

  const isRegistryActive = registryRoutes.some((r) => r.path === location.pathname);
  const isSettingsActive = location.pathname === SETTINGS_PATH;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-paper text-ink print:h-auto print:overflow-visible print:bg-white">
      {/* Barra superior operacional ancorada */}
      <header className="costura-topbar-wrap z-30 shrink-0 print:hidden">
        <span className="costura-topbar-surface" aria-hidden="true" />

        <div className="costura-topbar-rail">
          {/* Esquerda: fluxo principal + menu Cadastros (desktop) / marca + menu (mobile) */}
          <div className="flex min-w-0 items-center gap-1">
            {/* Botão mobile (< lg) */}
            <button
              type="button"
              onClick={() => setMenuAberto((prev) => !prev)}
              aria-label="Abrir menu de navegação"
              aria-expanded={menuAberto}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/8 text-paper transition-colors hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none lg:hidden"
            >
              {menuAberto ? (
                <X aria-hidden="true" className="size-4" />
              ) : (
                <Menu aria-hidden="true" className="size-4" />
              )}
            </button>

            <div className="ml-1.5 flex items-center gap-2 lg:hidden">
              <img
                src="/favicon.svg"
                alt=""
                aria-hidden="true"
                width={26}
                height={26}
                className="size-[26px] rounded-md ring-1 ring-white/20"
              />
              <span className="text-sm font-bold tracking-tight text-paper">CosturaOS</span>
            </div>

            {/* Navegação principal desktop (lg+) */}
            <nav aria-label="Navegação principal" className="hidden items-center gap-0.5 lg:flex">
              {topTabs.map((route) => {
                const Icon = route.icon;
                return (
                  <NavLink
                    key={route.path}
                    to={route.path}
                    title={route.description}
                    onClick={() => setCadastrosAberto(false)}
                    className={({ isActive }) =>
                      cn(
                        "relative flex h-[50px] min-w-[66px] flex-col items-center justify-center gap-1 rounded-xl px-2.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green active:scale-[0.98]",
                        isActive
                          ? "bg-white/15 font-semibold text-paper shadow-2xs after:absolute after:right-2.5 after:bottom-0 after:left-2.5 after:h-[2.5px] after:rounded-full after:bg-green"
                          : "text-paper/75 hover:bg-white/10 hover:text-paper",
                      )
                    }
                  >
                    <Icon aria-hidden="true" className="size-[17px] shrink-0" />
                    <span className="leading-none whitespace-nowrap">{shortLabel(route)}</span>
                  </NavLink>
                );
              })}

              {registryRoutes.length > 0 && (
                <div ref={cadastrosRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setCadastrosAberto((prev) => !prev)}
                    aria-expanded={cadastrosAberto}
                    aria-haspopup="menu"
                    title="Clientes e Máquinas cadastradas"
                    className={cn(
                      "relative flex h-[50px] min-w-[74px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-2.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green active:scale-[0.98]",
                      isRegistryActive || cadastrosAberto
                        ? "bg-white/15 font-semibold text-paper after:absolute after:right-2.5 after:bottom-0 after:left-2.5 after:h-[2.5px] after:rounded-full after:bg-green"
                        : "text-paper/75 hover:bg-white/10 hover:text-paper",
                    )}
                  >
                    <FolderKanban aria-hidden="true" className="size-[17px] shrink-0" />
                    <span className="inline-flex items-center gap-0.5 leading-none whitespace-nowrap">
                      Cadastros
                      <ChevronDown
                        aria-hidden="true"
                        className={cn(
                          "size-3 transition-transform duration-150",
                          cadastrosAberto && "rotate-180",
                        )}
                      />
                    </span>
                  </button>

                  {cadastrosAberto && (
                    <div
                      role="menu"
                      aria-label="Cadastros da oficina"
                      className="absolute top-[56px] left-0 z-40 w-56 rounded-xl border border-navy/15 bg-white p-1.5 text-ink shadow-xl"
                    >
                      {registryRoutes.map((route) => {
                        const Icon = route.icon;
                        return (
                          <NavLink
                            key={route.path}
                            to={route.path}
                            role="menuitem"
                            onClick={() => setCadastrosAberto(false)}
                            className={({ isActive }) =>
                              cn(
                                "flex items-start gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                                isActive ? "bg-secondary font-semibold text-navy" : "text-ink hover:bg-muted",
                              )
                            }
                          >
                            <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-navy" />
                            <div className="min-w-0">
                              <p className="leading-tight font-medium">{route.label}</p>
                              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                                {route.description}
                              </p>
                            </div>
                          </NavLink>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>
          </div>

          {/* Centro: cartão elevado de lotação e ocupação ao vivo */}
          <div className="hidden justify-center lg:flex">{summarySlot}</div>

          {/* Direita: Ajustes, Atualizações, Operador e Sair */}
          <div className="flex min-w-0 items-center justify-end gap-1">
            {settingsRoute && (
              <NavLink
                to={settingsRoute.path}
                title="Serviços, capacidade da bancada e código de convite"
                className={cn(
                  "relative hidden h-[50px] min-w-[60px] flex-col items-center justify-center gap-1 rounded-xl px-2.5 text-[11px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-green active:scale-[0.98] lg:flex",
                  isSettingsActive
                    ? "bg-white/15 font-semibold text-paper after:absolute after:right-2.5 after:bottom-0 after:left-2.5 after:h-[2.5px] after:rounded-full after:bg-green"
                    : "text-paper/75 hover:bg-white/10 hover:text-paper",
                )}
              >
                <Settings aria-hidden="true" className="size-[17px] shrink-0" />
                <span className="leading-none">Ajustes</span>
              </NavLink>
            )}

            {headerActions && <div className="flex shrink-0 items-center">{headerActions}</div>}

            {version && onOpenUpdates && !headerActions && (
              <button
                type="button"
                onClick={onOpenUpdates}
                title="Atualizações e sobre"
                className="hidden h-8 cursor-pointer items-center rounded-lg border border-white/15 bg-white/8 px-2 font-mono text-[11px] font-semibold text-paper/85 transition-colors hover:bg-white/15 hover:text-paper focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none sm:inline-flex"
              >
                v{version}
              </button>
            )}

            {userEmail && (
              <>
                <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-white/15 sm:block" />
                <div
                  title={userEmail}
                  className="hidden max-w-[160px] items-center gap-1.5 rounded-lg bg-white/8 px-2.5 py-1.5 text-xs text-paper/90 md:flex"
                >
                  <UserRound aria-hidden="true" className="size-3.5 shrink-0 text-green" />
                  <span className="truncate font-medium">{compactEmail(userEmail)}</span>
                </div>
              </>
            )}

            {onSignOut && (
              <button
                type="button"
                onClick={() => {
                  setMenuAberto(false);
                  onSignOut();
                }}
                aria-label="Sair da conta"
                title="Sair da conta"
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-paper/85 transition-colors hover:bg-red-500/25 hover:text-white focus-visible:ring-2 focus-visible:ring-green focus-visible:outline-none active:scale-[0.98]"
              >
                <LogOut aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            )}
          </div>
        </div>

        {/* Menu suspenso responsivo em telas compactas (< lg) */}
        {menuAberto && (
          <div className="fixed inset-x-0 top-[58px] bottom-0 z-40 lg:hidden">
            <div
              aria-hidden="true"
              onClick={() => setMenuAberto(false)}
              className="fixed inset-0 top-[58px] bg-ink/45 backdrop-blur-[1px]"
            />
            <nav
              aria-label="Navegação mobile"
              className="relative z-50 mx-3 mt-2 max-h-[calc(100dvh-76px)] overflow-y-auto rounded-2xl border border-white/15 bg-navy p-3 text-paper shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-semibold tracking-wider text-paper/70 uppercase">
                  Menu da oficina
                </span>
                <button
                  type="button"
                  onClick={() => setMenuAberto(false)}
                  aria-label="Fechar menu"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg text-paper/80 hover:bg-white/10 hover:text-paper"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {routes.map((route) => {
                  const Icon = route.icon;
                  return (
                    <NavLink
                      key={route.path}
                      to={route.path}
                      onClick={() => setMenuAberto(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm transition-colors",
                          isActive
                            ? "bg-white/15 font-semibold text-paper ring-1 ring-green/50"
                            : "text-paper/80 hover:bg-white/10 hover:text-paper",
                        )
                      }
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0 text-green" />
                      <span className="truncate">{shortLabel(route)}</span>
                    </NavLink>
                  );
                })}
              </div>

              {(userEmail || version) && (
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs text-paper/75">
                  <span className="truncate">{userEmail ?? "Balcão CosturaOS"}</span>
                  {version && onOpenUpdates && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAberto(false);
                        onOpenUpdates();
                      }}
                      className="rounded-md bg-white/10 px-2 py-1 font-mono text-[11px] font-semibold text-paper"
                    >
                      v{version}
                    </button>
                  )}
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain print:overflow-visible">
        {/* Faixa limpa de título/contexto da tela ativa */}
        <div className="mx-auto w-full max-w-[1440px] shrink-0 px-4 pt-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/75 pb-3">
            <div className="min-w-0">
              <h1 className="truncate text-lg leading-tight font-bold tracking-tight text-navy sm:text-xl">
                {activeRoute?.label ?? "CosturaOS"}
              </h1>
              {activeRoute?.description && (
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{activeRoute.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Área de trabalho com 100% da largura disponível */}
        <main className="flex-1 px-4 py-4 sm:px-6 lg:px-8 print:overflow-visible print:p-0">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
