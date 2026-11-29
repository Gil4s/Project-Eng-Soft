import { useEffect, useRef, useState, type FormEvent } from "react";
import { AlertCircle, CalendarDays, Loader2, Search, ShieldCheck, UserRound } from "lucide-react";
import {
  consultarOsPublica,
  extrairNumeroOsDaUrl,
  type ConsultaOSPublica,
  type ErrosCamposConsultaOS,
} from "@/application/consultarOs";
import { AgendaOnlineTab } from "@/components/AgendaOnlineTab";
import { ContaEquipeTab, type AvisoConfirmacaoConta } from "@/components/ContaEquipeTab";
import { ResultadoOSCard } from "@/components/ResultadoOSCard";
import {
  buscarAgendaOperario,
  buscarDisponibilidadePublica,
  executarConsultaOsRpc,
  portalAuthGateway,
  type ExecutorAgendaOperario,
  type ExecutorDisponibilidadePublica,
  type ExecutorRpcConsultaOS,
  type PortalAuthGateway,
} from "@/infrastructure/supabase";
import { cn } from "@/lib/utils";

type AbaPortal = "os" | "agenda" | "conta";

export interface AppProps {
  executarRpc?: ExecutorRpcConsultaOS;
  carregarDisponibilidade?: ExecutorDisponibilidadePublica;
  carregarAgendaOperario?: ExecutorAgendaOperario;
  authGateway?: PortalAuthGateway;
  initialSearch?: string;
  initialHash?: string;
}

function detectarRetornoConfirmacaoEmail(search: string, hash: string): AvisoConfirmacaoConta | null {
  const hashLimpo = hash.startsWith("#") ? hash.slice(1) : hash;
  const hashParams = new URLSearchParams(hashLimpo);
  const searchParams = new URLSearchParams(search);

  const erro = hashParams.get("error") ?? searchParams.get("error");
  if (erro) {
    return {
      tipo: "erro",
      mensagem:
        "Este link de confirmação expirou ou já foi utilizado. Entre com seu e-mail e senha ou solicite um novo código.",
    };
  }

  const tipo = (hashParams.get("type") ?? searchParams.get("type") ?? "").toLowerCase();
  const temToken =
    hashParams.has("access_token") || hashParams.has("refresh_token") || searchParams.has("code");
  if (tipo === "signup" || tipo === "email" || temToken) {
    return {
      tipo: "sucesso",
      mensagem:
        "E-mail confirmado com sucesso! Sua conta CosturaOS está ativa — você já pode voltar ao aplicativo desktop ou acompanhar a agenda por aqui.",
    };
  }

  return null;
}

function extrairAbaInicial(search: string, retornoAuth: AvisoConfirmacaoConta | null): AbaPortal {
  if (retornoAuth) return "conta";
  const params = new URLSearchParams(search);
  const aba = params.get("aba")?.toLowerCase();
  if (aba === "agenda") return "agenda";
  if (aba === "conta" || aba === "cadastro") return "conta";
  return "os";
}

// Plataforma Web Mobile-First do CosturaOS:
// 1. Acompanhar OS (público, RN07/RNF04)
// 2. Agenda Online (disponibilidade pública p/ cliente + fila ao vivo p/ operário autenticado, RF08)
// 3. Conta da Equipe (cadastro com convite + verificação por e-mail + login)
export default function App({
  executarRpc = executarConsultaOsRpc,
  carregarDisponibilidade = buscarDisponibilidadePublica,
  carregarAgendaOperario = buscarAgendaOperario,
  authGateway = portalAuthGateway,
  initialSearch,
  initialHash,
}: AppProps) {
  const searchAtual = initialSearch ?? (typeof window !== "undefined" ? window.location.search : "");
  const hashAtual = initialHash ?? (typeof window !== "undefined" ? window.location.hash : "");
  const numeroOsInicial = extrairNumeroOsDaUrl(searchAtual);
  const [avisoAuth] = useState<AvisoConfirmacaoConta | null>(() =>
    detectarRetornoConfirmacaoEmail(searchAtual, hashAtual),
  );

  const [aba, setAba] = useState<AbaPortal>(() => extrairAbaInicial(searchAtual, avisoAuth));
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [numeroOs, setNumeroOs] = useState(numeroOsInicial);
  const [ultimos4, setUltimos4] = useState("");
  const [errosCampos, setErrosCampos] = useState<ErrosCamposConsultaOS>({});
  const [erroConsulta, setErroConsulta] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ConsultaOSPublica | null>(null);

  const inputOsRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let ativo = true;
    void authGateway.getSession().then((session) => {
      if (ativo) setUserEmail(session?.user?.email ?? null);
    });
    const unsubscribe = authGateway.onAuthChange((session) => {
      if (ativo) setUserEmail(session?.user?.email ?? null);
    });
    return () => {
      ativo = false;
      unsubscribe();
    };
  }, [authGateway]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (carregando) return;

    setErrosCampos({});
    setErroConsulta(null);
    setCarregando(true);

    try {
      const resposta = await consultarOsPublica({ numeroOs, ultimos4 }, executarRpc);
      if (resposta.ok) {
        setResultado(resposta.dados);
        return;
      }

      if (resposta.tipo === "validacao") {
        setErrosCampos(resposta.errosCampos);
        return;
      }

      setErroConsulta(resposta.mensagem);
    } finally {
      setCarregando(false);
    }
  }

  function handleNovaConsulta() {
    setResultado(null);
    setErroConsulta(null);
    setErrosCampos({});
    setNumeroOs("");
    setUltimos4("");
    queueMicrotask(() => inputOsRef.current?.focus());
  }

  const authenticated = Boolean(userEmail);

  const tabs: ReadonlyArray<{ id: AbaPortal; label: string; icon: typeof Search }> = [
    { id: "os", label: "Acompanhar", icon: Search },
    { id: "agenda", label: "Agenda", icon: CalendarDays },
    { id: "conta", label: authenticated ? "Operário" : "Conta", icon: UserRound },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      {/* Barra superior responsiva da marca CosturaOS */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy text-paper shadow-sm">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt="Logo CosturaOS"
              width={32}
              height={32}
              className="size-8 rounded-lg ring-1 ring-white/20"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold tracking-tight text-paper">CosturaOS</span>
              <span className="text-[11px] text-paper/70">Portal & Agenda Online</span>
            </div>
          </div>

          {/* Navegação em abas para telas maiores (sm+) */}
          <nav aria-label="Seções do portal" className="hidden items-center gap-1 sm:flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = aba === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAba(tab.id)}
                  className={cn(
                    "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                    active
                      ? "bg-white/15 text-paper ring-1 ring-green/50"
                      : "text-paper/75 hover:bg-white/10 hover:text-paper",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                  {tab.id === "conta" && authenticated && (
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-green" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Conteúdo principal centralizado e mobile-first */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 pt-6 pb-24 sm:px-6 sm:py-8">
        {aba === "os" && (
          <div className="mx-auto flex w-full max-w-lg flex-col gap-5">
            <div className="flex flex-col gap-1 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Consulte sua OS</h1>
              <p className="text-sm text-ink/75">
                Acompanhe em que etapa está o conserto da sua máquina de costura.
              </p>
            </div>

            <div aria-live="polite">
              {resultado ? (
                <ResultadoOSCard dados={resultado} onNovaConsulta={handleNovaConsulta} />
              ) : (
                <section
                  aria-label="Formulário de consulta da ordem de serviço"
                  className="rounded-2xl border border-navy/15 bg-white p-5 shadow-xs sm:p-6"
                >
                  {numeroOsInicial && numeroOs === numeroOsInicial && (
                    <p className="mb-4 rounded-xl border border-navy/15 bg-navy/5 px-3.5 py-2.5 text-xs text-navy">
                      Número da OS preenchido pelo link. Informe os 4 últimos dígitos do seu celular para
                      consultar.
                    </p>
                  )}

                  <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="campo-numero-os" className="text-sm font-semibold text-ink">
                        Número da OS
                      </label>
                      <input
                        ref={inputOsRef}
                        id="campo-numero-os"
                        name="numero_os"
                        type="text"
                        value={numeroOs}
                        onChange={(event) => {
                          setNumeroOs(event.target.value);
                          if (errosCampos.numeroOs) {
                            setErrosCampos((prev) => ({ ...prev, numeroOs: undefined }));
                          }
                        }}
                        placeholder="OS-2026-0042"
                        autoCapitalize="characters"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={30}
                        disabled={carregando}
                        aria-invalid={Boolean(errosCampos.numeroOs)}
                        aria-describedby={errosCampos.numeroOs ? "erro-numero-os" : undefined}
                        className={cn(
                          "h-11 w-full rounded-xl border bg-white px-3.5 text-base text-ink placeholder:text-ink/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60",
                          errosCampos.numeroOs ? "border-red-500" : "border-slate-300 hover:border-navy/50",
                        )}
                      />
                      {errosCampos.numeroOs && (
                        <p id="erro-numero-os" className="text-xs font-medium text-red-700">
                          {errosCampos.numeroOs}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="campo-ultimos-4" className="text-sm font-semibold text-ink">
                        4 últimos dígitos do celular
                      </label>
                      <input
                        id="campo-ultimos-4"
                        name="ultimos4"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]{4}"
                        maxLength={4}
                        autoComplete="off"
                        value={ultimos4}
                        onChange={(event) => {
                          const apenasDigitos = event.target.value.replace(/\D/g, "").slice(0, 4);
                          setUltimos4(apenasDigitos);
                          if (errosCampos.ultimos4) {
                            setErrosCampos((prev) => ({ ...prev, ultimos4: undefined }));
                          }
                        }}
                        placeholder="1234"
                        disabled={carregando}
                        aria-invalid={Boolean(errosCampos.ultimos4)}
                        aria-describedby={errosCampos.ultimos4 ? "erro-ultimos-4" : "dica-ultimos-4"}
                        className={cn(
                          "h-11 w-full rounded-xl border bg-white px-3.5 text-base tracking-widest text-ink placeholder:tracking-normal placeholder:text-ink/40 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60",
                          errosCampos.ultimos4 ? "border-red-500" : "border-slate-300 hover:border-navy/50",
                        )}
                      />
                      {errosCampos.ultimos4 ? (
                        <p id="erro-ultimos-4" className="text-xs font-medium text-red-700">
                          {errosCampos.ultimos4}
                        </p>
                      ) : (
                        <p id="dica-ultimos-4" className="text-xs text-ink/60">
                          Use o número de WhatsApp cadastrado na abertura da OS.
                        </p>
                      )}
                    </div>

                    {erroConsulta && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                      >
                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
                        <p className="leading-snug">{erroConsulta}</p>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={carregando}
                      aria-busy={carregando}
                      className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-paper shadow-xs transition-colors hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {carregando ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          Consultando…
                        </>
                      ) : (
                        <>
                          <Search className="size-4" aria-hidden="true" />
                          Consultar OS
                        </>
                      )}
                    </button>
                  </form>
                </section>
              )}
            </div>
          </div>
        )}

        {aba === "agenda" && (
          <AgendaOnlineTab
            authenticated={authenticated}
            userEmail={userEmail}
            onGoToAccount={() => setAba("conta")}
            carregarDisponibilidade={carregarDisponibilidade}
            carregarAgendaOperario={carregarAgendaOperario}
          />
        )}

        {aba === "conta" && (
          <div className="mx-auto w-full max-w-lg">
            <ContaEquipeTab
              authenticated={authenticated}
              userEmail={userEmail}
              onAuthenticated={() => {
                void authGateway.getSession().then((session) => {
                  setUserEmail(session?.user?.email ?? null);
                });
              }}
              onOpenAgenda={() => setAba("agenda")}
              authGateway={authGateway}
              avisoExterno={avisoAuth}
            />
          </div>
        )}
      </main>

      <footer className="hidden border-t border-slate-200/80 px-4 py-4 sm:block">
        <p className="mx-auto flex max-w-2xl items-center justify-center gap-2 text-center text-xs text-ink/60">
          <ShieldCheck className="size-4 shrink-0 text-green-text" aria-hidden="true" />
          Consulta pública somente leitura. Nenhum dado pessoal sensível é exposto sem autenticação.
        </p>
      </footer>

      {/* Barra inferior fixa para celular (< sm) */}
      <nav
        aria-label="Navegação mobile do portal"
        className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-xs sm:hidden"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = aba === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAba(tab.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors",
                active ? "text-navy" : "text-ink/55",
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-5 left-5 h-0.5 rounded-full bg-green-text"
                />
              )}
              <Icon className="size-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
