import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, LoaderCircle, Lock, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, type SignInResult } from "@/infrastructure/authContext";

const STORAGE_EMAIL_KEY = "costuraos:ultimo_email";

const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export interface LoginPageProps {
  version?: string;
  onSignIn?: (email: string, password: string) => Promise<SignInResult>;
}

function lerEmailSalvo(): string {
  try {
    return window.localStorage.getItem(STORAGE_EMAIL_KEY) ?? "";
  } catch {
    return "";
  }
}

function salvarEmailLocal(email: string, lembrar: boolean) {
  try {
    if (lembrar) {
      window.localStorage.setItem(STORAGE_EMAIL_KEY, email.trim());
    } else {
      window.localStorage.removeItem(STORAGE_EMAIL_KEY);
    }
  } catch {
    // Sem localStorage disponível: ignora silenciosamente.
  }
}

export function LoginPage({ version, onSignIn }: LoginPageProps = {}) {
  const navigate = useNavigate();
  const auth = useAuth();
  const executarLogin = onSignIn ?? auth.signIn;

  const emailSalvo = lerEmailSalvo();
  const [lembrarEmail, setLembrarEmail] = useState(Boolean(emailSalvo));
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: emailSalvo, password: "" },
  });

  async function onSubmit(data: LoginFormData) {
    setServerError(null);
    const resultado = await executarLogin(data.email, data.password);

    if (!resultado.ok) {
      setServerError(resultado.message);
      return;
    }

    salvarEmailLocal(data.email, lembrarEmail);
    navigate("/bancada", { replace: true });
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
          <CardHeader className="border-b">
            <CardTitle className="text-lg">Acesso ao balcão</CardTitle>
            <CardDescription>
              Entre com o e-mail e a senha do operador para abrir OS, gerenciar a bancada e registrar
              entregas.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="login-email">E-mail</Label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    autoFocus={!emailSalvo}
                    placeholder="operador@oficina.com"
                    className="h-10 pl-9"
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "login-email-erro" : undefined}
                    disabled={isSubmitting}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p id="login-email-erro" className="text-xs font-medium text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="login-password">Senha</Label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="login-password"
                    type={mostrarSenha ? "text" : "password"}
                    autoComplete="current-password"
                    autoFocus={Boolean(emailSalvo)}
                    placeholder="Digite sua senha"
                    className="h-10 pr-10 pl-9"
                    aria-invalid={errors.password ? true : undefined}
                    aria-describedby={errors.password ? "login-password-erro" : undefined}
                    disabled={isSubmitting}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((atual) => !atual)}
                    aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {mostrarSenha ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="login-password-erro" className="text-xs font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
                <input
                  type="checkbox"
                  checked={lembrarEmail}
                  onChange={(e) => setLembrarEmail(e.target.checked)}
                  className="size-3.5 rounded accent-navy"
                />
                <span>Lembrar meu e-mail neste computador</span>
              </label>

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
                    Entrando…
                  </>
                ) : (
                  "Entrar na oficina"
                )}
              </Button>

              {/* Mesmo formato de "Entrar na oficina", em verde, para quem ainda não tem conta. */}
              <Link
                to="/cadastro"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green text-sm font-medium text-[#142544] transition-[background-color,transform] duration-150 ease-out hover:bg-green/85 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-[0.98]"
              >
                <UserPlus className="size-4" aria-hidden="true" />
                Criar conta com convite
              </Link>
            </form>
          </CardContent>

          <CardFooter className="justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-green-text" aria-hidden="true" />
              Acesso restrito à equipe da oficina
            </span>
            {version && <span>v{version}</span>}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
