import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  MailCheck,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useAuth,
  type SignUpInput,
  type SignUpResult,
  type VerifySignupResult,
} from "@/infrastructure/authContext";

const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Informe seu nome completo."),
    email: z.email("Informe um e-mail válido."),
    inviteCode: z.string().trim().min(4, "Informe o código de convite da oficina."),
    password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres."),
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export interface RegisterPageProps {
  version?: string;
  onSignUp?: (input: SignUpInput) => Promise<SignUpResult>;
  onVerifyCode?: (email: string, code: string) => Promise<VerifySignupResult>;
  onResendCode?: (email: string) => Promise<VerifySignupResult>;
}

const RESEND_COOLDOWN_SECONDS = 60;

export function RegisterPage({ version, onSignUp, onVerifyCode, onResendCode }: RegisterPageProps = {}) {
  const navigate = useNavigate();
  const auth = useAuth();
  const executarCadastro = onSignUp ?? auth.signUp;
  const executarVerificacao = onVerifyCode ?? auth.verifySignupCode;
  const executarReenvio = onResendCode ?? auth.resendSignupCode;

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1_000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      inviteCode: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(data: RegisterFormData) {
    setServerError(null);
    const resultado = await executarCadastro({
      name: data.name,
      email: data.email,
      password: data.password,
      inviteCode: data.inviteCode,
    });

    if (!resultado.ok) {
      setServerError(resultado.message);
      return;
    }

    if (!resultado.needsEmailConfirmation) {
      toast.success("Conta criada com sucesso! Bem-vindo ao CosturaOS.");
      navigate("/bancada", { replace: true });
      return;
    }

    setPendingEmail(data.email.trim());
    setCooldown(RESEND_COOLDOWN_SECONDS);
    toast.success("Cadastro iniciado! Enviamos um e-mail de confirmação.");
  }

  async function handleVerifyOtp(event: React.FormEvent) {
    event.preventDefault();
    if (!pendingEmail) return;

    const codigoLimpo = otpCode.replace(/\D/g, "");
    if (codigoLimpo.length < 6) {
      setServerError("Digite o código de 6 dígitos enviado para o seu e-mail.");
      return;
    }

    setServerError(null);
    setOtpSubmitting(true);
    try {
      const res = await executarVerificacao(pendingEmail, codigoLimpo);
      if (!res.ok) {
        setServerError(res.message);
        return;
      }
      toast.success("E-mail confirmado! Bem-vindo ao CosturaOS.");
      navigate("/bancada", { replace: true });
    } finally {
      setOtpSubmitting(false);
    }
  }

  async function handleResend() {
    if (!pendingEmail || cooldown > 0 || resending) return;
    setServerError(null);
    setResending(true);
    try {
      const res = await executarReenvio(pendingEmail);
      if (!res.ok) {
        setServerError(res.message);
        return;
      }
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toast.success("Novo e-mail de confirmação enviado.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-full w-full flex-1 flex-col items-center justify-center bg-gradient-to-b from-paper via-paper to-secondary/70 px-4 py-8">
      <div className="flex w-full max-w-md flex-col gap-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.svg"
              alt="Logo CosturaOS"
              width={48}
              height={48}
              className="size-12 rounded-xl shadow-sm"
            />
            <div className="flex flex-col text-left">
              <span className="text-2xl leading-tight font-bold tracking-tight text-navy">CosturaOS</span>
              <span className="text-xs font-medium text-muted-foreground">
                Gestão de Oficina · Máquinas de Costura e Bordar
              </span>
            </div>
          </div>
        </div>

        <Card className="border-navy/15 shadow-sm">
          {pendingEmail ? (
            <>
              <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <MailCheck className="size-5 text-green-text" aria-hidden="true" />
                  Confirme seu e-mail
                </CardTitle>
                <CardDescription>
                  Enviamos uma mensagem de confirmação para{" "}
                  <strong className="font-semibold text-navy">{pendingEmail}</strong>.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form className="flex flex-col gap-4" onSubmit={handleVerifyOtp} noValidate>
                  <div className="rounded-lg border border-green/40 bg-accent/55 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                    <p className="flex items-center gap-1.5 font-semibold text-green-text">
                      <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                      E-mail enviado com sucesso
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      Digite o código de 6 dígitos recebido no seu e-mail para ativar a conta e entrar direto
                      no aplicativo.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="cadastro-otp">Código de confirmação (6 dígitos)</Label>
                    <Input
                      id="cadastro-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      maxLength={8}
                      placeholder="000000"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="h-11 text-center font-mono text-lg tracking-[0.35em]"
                      disabled={otpSubmitting}
                    />
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <Button type="submit" size="lg" className="w-full" disabled={otpSubmitting}>
                    {otpSubmitting ? (
                      <>
                        <LoaderCircle
                          className="size-4 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Validando código…
                      </>
                    ) : (
                      "Confirmar conta e entrar"
                    )}
                  </Button>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => void handleResend()}
                      disabled={cooldown > 0 || resending}
                      className="cursor-pointer font-medium text-navy underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
                    >
                      {resending
                        ? "Reenviando…"
                        : cooldown > 0
                          ? `Reenviar e-mail em ${cooldown}s`
                          : "Não recebeu? Reenviar e-mail"}
                    </button>

                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-navy"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      Voltar ao login
                    </Link>
                  </div>
                </form>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="border-b">
                <CardTitle className="text-lg">Criar conta de operador</CardTitle>
                <CardDescription>
                  Informe seus dados e o código de convite da oficina. Enviaremos um e-mail para confirmar o
                  cadastro.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <form className="flex flex-col gap-3.5" onSubmit={handleSubmit(onSubmit)} noValidate>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="cadastro-nome">Nome completo</Label>
                    <div className="relative">
                      <UserRound
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="cadastro-nome"
                        type="text"
                        autoComplete="name"
                        autoFocus
                        placeholder="Ex.: Maria Aparecida"
                        className="h-10 pl-9"
                        aria-invalid={errors.name ? true : undefined}
                        disabled={isSubmitting}
                        {...register("name")}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-xs font-medium text-destructive">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="cadastro-email">E-mail</Label>
                    <div className="relative">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="cadastro-email"
                        type="email"
                        autoComplete="email"
                        placeholder="operador@oficina.com"
                        className="h-10 pl-9"
                        aria-invalid={errors.email ? true : undefined}
                        disabled={isSubmitting}
                        {...register("email")}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs font-medium text-destructive">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="cadastro-convite">Código de convite da oficina</Label>
                    <div className="relative">
                      <KeyRound
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="cadastro-convite"
                        type="text"
                        autoComplete="off"
                        placeholder="Código fornecido pela oficina"
                        className="h-10 pl-9 font-mono uppercase"
                        aria-invalid={errors.inviteCode ? true : undefined}
                        disabled={isSubmitting}
                        {...register("inviteCode")}
                      />
                    </div>
                    {errors.inviteCode ? (
                      <p className="text-xs font-medium text-destructive">{errors.inviteCode.message}</p>
                    ) : (
                      <p className="text-[11px] text-muted-foreground">
                        Solicite o código ao gestor da oficina para liberar o acesso ao banco.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="cadastro-senha">Senha</Label>
                      <div className="relative">
                        <Lock
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        <Input
                          id="cadastro-senha"
                          type={mostrarSenha ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Mín. 8 caracteres"
                          className="h-10 pr-9 pl-9"
                          aria-invalid={errors.password ? true : undefined}
                          disabled={isSubmitting}
                          {...register("password")}
                        />
                        <button
                          type="button"
                          onClick={() => setMostrarSenha((atual) => !atual)}
                          aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                          className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          {mostrarSenha ? (
                            <EyeOff className="size-4" aria-hidden="true" />
                          ) : (
                            <Eye className="size-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-xs font-medium text-destructive">{errors.password.message}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="cadastro-confirmar-senha">Confirmar senha</Label>
                      <Input
                        id="cadastro-confirmar-senha"
                        type={mostrarSenha ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Repita a senha"
                        className="h-10"
                        aria-invalid={errors.confirmPassword ? true : undefined}
                        disabled={isSubmitting}
                        {...register("confirmPassword")}
                      />
                      {errors.confirmPassword && (
                        <p className="text-xs font-medium text-destructive">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  <Button type="submit" size="lg" className="mt-1 w-full" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          className="size-4 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        Criando conta…
                      </>
                    ) : (
                      "Criar conta e enviar e-mail"
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    Já tem acesso?{" "}
                    <Link to="/login" className="font-semibold text-navy underline-offset-4 hover:underline">
                      Voltar para o login
                    </Link>
                  </p>
                </form>
              </CardContent>
            </>
          )}

          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-green-text" aria-hidden="true" />
              Cadastro protegido por convite da oficina
            </span>
            {version && <span className="font-mono">v{version}</span>}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
