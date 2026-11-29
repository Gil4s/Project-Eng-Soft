import { useRef, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Search, ShieldCheck } from "lucide-react";
import {
  consultarOsPublica,
  extrairNumeroOsDaUrl,
  type ConsultaOSPublica,
  type ErrosCamposConsultaOS,
} from "@/application/consultarOs";
import { ResultadoOSCard } from "@/components/ResultadoOSCard";
import { executarConsultaOsRpc, type ExecutorRpcConsultaOS } from "@/infrastructure/supabase";
import { cn } from "@/lib/utils";

export interface AppProps {
  executarRpc?: ExecutorRpcConsultaOS;
  initialSearch?: string;
}

// Portal público do cliente (CSU08, RF11, RN07, RNF02, RNF03, RNF04).
export default function App({ executarRpc = executarConsultaOsRpc, initialSearch }: AppProps) {
  const numeroOsInicial = extrairNumeroOsDaUrl(
    initialSearch ?? (typeof window !== "undefined" ? window.location.search : ""),
  );

  const [numeroOs, setNumeroOs] = useState(numeroOsInicial);
  const [ultimos4, setUltimos4] = useState("");
  const [errosCampos, setErrosCampos] = useState<ErrosCamposConsultaOS>({});
  const [erroConsulta, setErroConsulta] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState<ConsultaOSPublica | null>(null);

  const inputOsRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="flex min-h-screen flex-col justify-between bg-paper text-ink">
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt="Logo CosturaOS"
              width={40}
              height={40}
              className="size-10 rounded-xl shadow-xs"
            />
            <div className="flex flex-col text-left">
              <span className="text-base font-bold leading-tight text-navy">CosturaOS</span>
              <span className="text-xs font-medium text-ink/65">Portal do Cliente</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">Consulte sua OS</h1>
            <p className="text-sm text-ink/75 sm:text-base">
              Acompanhe em que etapa está o conserto da sua máquina de costura.
            </p>
          </div>
        </header>

        <div aria-live="polite">
          {resultado ? (
            <ResultadoOSCard dados={resultado} onNovaConsulta={handleNovaConsulta} />
          ) : (
            <section
              aria-label="Formulário de consulta da ordem de serviço"
              className="rounded-2xl border border-navy/15 bg-white p-5 shadow-sm sm:p-6"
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
      </main>

      <footer className="border-t border-slate-200/80 px-4 py-4">
        <p className="mx-auto flex max-w-lg items-center justify-center gap-2 text-center text-xs text-ink/60">
          <ShieldCheck className="size-4 shrink-0 text-green-text" aria-hidden="true" />
          Consulta pública somente leitura. Nenhum dado pessoal sensível é exibido.
        </p>
      </footer>
    </div>
  );
}
