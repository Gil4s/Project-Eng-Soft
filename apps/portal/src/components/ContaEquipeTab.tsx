import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { portalAuthGateway, type PortalAuthGateway } from "@/infrastructure/supabase";
import { cn } from "@/lib/utils";

export interface AvisoConfirmacaoConta {
  tipo: "sucesso" | "erro";
  mensagem: string;
}

export interface ContaEquipeTabProps {
  authenticated: boolean;
  userEmail: string | null;
  onAuthenticated: () => void;
  onOpenAgenda: () => void;
  authGateway?: PortalAuthGateway;
  avisoExterno?: AvisoConfirmacaoConta | null;
}

type ModoConta = "cadastro" | "login";

const COOLDOWN_REENVIO_SEG = 60;

export function ContaEquipeTab({
  authenticated,
  userEmail,
  onAuthenticated,
  onOpenAgenda,
  authGateway = portalAuthGateway,
  avisoExterno = null,
}: ContaEquipeTabProps) {
  const [modo, setModo] = useState<ModoConta>("cadastro");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [convite, setConvite] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const [emailPendente, setEmailPendente] = useState<string | null>(null);
  const [codigoOtp, setCodigoOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [avisoSucesso, setAvisoSucesso] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1_000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  async function handleCadastro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);
    setAvisoSucesso(null);

    if (nome.trim().length < 3) {
      setErro("Informe seu nome completo.");
      return;
    }
    if (!email.includes("@")) {
      setErro("Informe um e-mail válido.");
      return;
    }
    if (convite.trim().length < 4) {
      setErro("Informe o código de convite da oficina.");
      return;
    }
    if (senha.length < 8) {
      setErro("A senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setEnviando(true);
    try {
      const res = await authGateway.signUp({
        name: nome.trim(),
        email: email.trim(),
        password: senha,
        inviteCode: convite.trim(),
      });
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      if (!res.needsEmailConfirmation) {
        onAuthenticated();
        onOpenAgenda();
        return;
      }
      setEmailPendente(email.trim());
      setCooldown(COOLDOWN_REENVIO_SEG);
      setAvisoSucesso("Enviamos um e-mail de confirmação com o código de 6 dígitos.");
    } finally {
      setEnviando(false);
    }
  }

  async function handleConfirmarOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!emailPendente) return;
    setErro(null);

    const limpo = codigoOtp.replace(/\D/g, "");
    if (limpo.length < 6) {
      setErro("Digite o código de 6 dígitos enviado para o seu e-mail.");
      return;
    }

    setEnviando(true);
    try {
      const res = await authGateway.verifyOtp(emailPendente, limpo);
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      setEmailPendente(null);
      setCodigoOtp("");
      onAuthenticated();
      onOpenAgenda();
    } finally {
      setEnviando(false);
    }
  }

  async function handleReenviar() {
    if (!emailPendente || cooldown > 0 || enviando) return;
    setErro(null);
    setAvisoSucesso(null);
    setEnviando(true);
    try {
      const res = await authGateway.resendOtp(emailPendente);
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      setCooldown(COOLDOWN_REENVIO_SEG);
      setAvisoSucesso("Novo e-mail de confirmação enviado.");
    } finally {
      setEnviando(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro(null);

    if (!email.includes("@") || !senha) {
      setErro("Informe seu e-mail e senha.");
      return;
    }

    setEnviando(true);
    try {
      const res = await authGateway.signIn(email.trim(), senha);
      if (!res.ok) {
        setErro(res.message);
        return;
      }
      onAuthenticated();
      onOpenAgenda();
    } finally {
      setEnviando(false);
    }
  }

  async function handleSair() {
    setEnviando(true);
    try {
      await authGateway.signOut();
    } finally {
      setEnviando(false);
    }
  }

  if (authenticated) {
    return (
      <section className="rounded-2xl border border-navy/15 bg-white p-5 shadow-xs sm:p-6">
        {avisoExterno && avisoExterno.tipo === "sucesso" && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-green/50 bg-accent/70 px-3.5 py-2.5 text-xs font-medium text-green-text"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{avisoExterno.mensagem}</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-green-text">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide text-green-text uppercase">Operador conectado</p>
            <p className="truncate text-base font-bold text-navy">{userEmail}</p>
          </div>
        </div>

        <p className="mt-3 text-sm text-ink/75">
          Sua conta está verificada. Você já pode acompanhar a fila ao vivo da bancada na aba{" "}
          <strong>Agenda</strong> ou usar o mesmo e-mail e senha no aplicativo desktop do balcão.
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onOpenAgenda}
            className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-paper transition-colors hover:bg-navy/90"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            Abrir agenda da bancada
          </button>
          <button
            type="button"
            onClick={() => void handleSair()}
            disabled={enviando}
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-slate-50"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sair da conta
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
          Acesso da equipe da oficina
        </h1>
        <p className="mt-1 text-xs text-ink/70 sm:text-sm">
          Crie sua conta com o código de convite e confirmação por e-mail ou entre para acompanhar a agenda da
          bancada no celular.
        </p>
      </div>

      {avisoExterno && (
        <div
          role={avisoExterno.tipo === "erro" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs font-medium",
            avisoExterno.tipo === "erro"
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-green/50 bg-accent/70 text-green-text",
          )}
        >
          {avisoExterno.tipo === "erro" ? (
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          )}
          <span>{avisoExterno.mensagem}</span>
        </div>
      )}

      {emailPendente ? (
        <section className="rounded-2xl border border-navy/15 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5">
            <MailCheck className="size-5 text-green-text" aria-hidden="true" />
            <h2 className="text-base font-bold text-navy">Confirme seu e-mail</h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink/75">
            Enviamos um código para <strong className="text-navy">{emailPendente}</strong>. Digite os 6
            dígitos recebidos abaixo para ativar sua conta.
          </p>

          {avisoSucesso && (
            <div className="mt-3 rounded-xl border border-green/40 bg-accent/60 px-3.5 py-2.5 text-xs font-medium text-green-text">
              {avisoSucesso}
            </div>
          )}

          <form className="mt-4 flex flex-col gap-3.5" onSubmit={handleConfirmarOtp} noValidate>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="portal-otp" className="text-sm font-semibold text-ink">
                Código de confirmação (6 dígitos)
              </label>
              <input
                id="portal-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={codigoOtp}
                onChange={(e) => setCodigoOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                disabled={enviando}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-mono text-xl tracking-[0.35em] text-navy focus-visible:outline-2 focus-visible:outline-navy"
              />
            </div>

            {erro && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{erro}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-paper hover:bg-navy/90 disabled:opacity-60"
            >
              {enviando ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Validando…
                </>
              ) : (
                "Confirmar conta e entrar"
              )}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => void handleReenviar()}
                disabled={cooldown > 0 || enviando}
                className="cursor-pointer font-semibold text-navy underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink/50"
              >
                {cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar e-mail"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmailPendente(null);
                  setModo("login");
                  setErro(null);
                }}
                className="cursor-pointer font-medium text-ink/70 hover:text-navy"
              >
                Já confirmei, ir para Entrar
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="rounded-2xl border border-navy/15 bg-white p-5 shadow-xs sm:p-6">
          <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setModo("cadastro");
                setErro(null);
              }}
              className={cn(
                "h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors",
                modo === "cadastro" ? "bg-navy text-paper shadow-xs" : "text-ink/70 hover:text-navy",
              )}
            >
              Criar conta
            </button>
            <button
              type="button"
              onClick={() => {
                setModo("login");
                setErro(null);
              }}
              className={cn(
                "h-9 cursor-pointer rounded-lg text-xs font-semibold transition-colors",
                modo === "login" ? "bg-navy text-paper shadow-xs" : "text-ink/70 hover:text-navy",
              )}
            >
              Entrar
            </button>
          </div>

          {modo === "cadastro" ? (
            <form className="flex flex-col gap-3.5" onSubmit={handleCadastro} noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="portal-nome" className="text-sm font-semibold text-ink">
                  Nome completo
                </label>
                <div className="relative">
                  <UserRound
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-nome"
                    type="text"
                    autoComplete="name"
                    placeholder="Ex.: Maria Aparecida"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="portal-email-cad" className="text-sm font-semibold text-ink">
                  E-mail
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-email-cad"
                    type="email"
                    autoComplete="email"
                    placeholder="operador@oficina.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="portal-convite" className="text-sm font-semibold text-ink">
                  Código de convite da oficina
                </label>
                <div className="relative">
                  <KeyRound
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-convite"
                    type="text"
                    autoCapitalize="characters"
                    placeholder="Código fornecido pela oficina"
                    value={convite}
                    onChange={(e) => setConvite(e.target.value.toUpperCase())}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 font-mono text-base uppercase text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="portal-senha-cad" className="text-sm font-semibold text-ink">
                    Senha
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                      aria-hidden="true"
                    />
                    <input
                      id="portal-senha-cad"
                      type={mostrarSenha ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Mín. 8 caracteres"
                      value={senha}
                      onChange={(e) => setSenha(e.target.value)}
                      disabled={enviando}
                      className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-10 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarSenha((v) => !v)}
                      aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-ink/55 hover:bg-slate-100"
                    >
                      {mostrarSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="portal-confirmar-cad" className="text-sm font-semibold text-ink">
                    Confirmar senha
                  </label>
                  <input
                    id="portal-confirmar-cad"
                    type={mostrarSenha ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repita a senha"
                    value={confirmarSenha}
                    onChange={(e) => setConfirmarSenha(e.target.value)}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                </div>
              </div>

              {erro && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{erro}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-paper hover:bg-navy/90 disabled:opacity-60"
              >
                {enviando ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Criando conta…
                  </>
                ) : (
                  "Criar conta e enviar e-mail"
                )}
              </button>
            </form>
          ) : (
            <form className="flex flex-col gap-3.5" onSubmit={handleLogin} noValidate>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="portal-email-login" className="text-sm font-semibold text-ink">
                  E-mail
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-email-login"
                    type="email"
                    autoComplete="username"
                    placeholder="operador@oficina.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-3.5 pl-10 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="portal-senha-login" className="text-sm font-semibold text-ink">
                  Senha
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink/45"
                    aria-hidden="true"
                  />
                  <input
                    id="portal-senha-login"
                    type={mostrarSenha ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Digite sua senha"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    disabled={enviando}
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white pr-10 pl-10 text-base text-ink focus-visible:outline-2 focus-visible:outline-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((v) => !v)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-ink/55 hover:bg-slate-100"
                  >
                    {mostrarSenha ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {erro && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <span>{erro}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-paper hover:bg-navy/90 disabled:opacity-60"
              >
                {enviando ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Entrando…
                  </>
                ) : (
                  "Entrar na equipe"
                )}
              </button>
            </form>
          )}

          <p className="mt-4 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-[11px] text-ink/60">
            <ShieldCheck className="size-3.5 shrink-0 text-green-text" aria-hidden="true" />
            Cadastro protegido por código de convite e verificação por e-mail.
          </p>
        </section>
      )}
    </div>
  );
}
