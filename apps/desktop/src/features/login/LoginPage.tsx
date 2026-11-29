import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { z } from "zod";
import { supabase } from "@/infrastructure/supabase";

// Regras do formulário. O zod valida e também gera o tipo TypeScript dos campos.
const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe a senha."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  // Estado: mensagem de erro vinda do servidor (ex.: senha errada). Começa vazia.
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  // Só roda se os campos passarem na validação do zod.
  async function onSubmit(data: LoginFormData) {
    setServerError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (error) {
      // Mensagem genérica de propósito: não revela se o e-mail existe.
      setServerError("E-mail ou senha incorretos.");
      return;
    }

    navigate("/bancada");
  }

  return (
    <section className="mx-auto flex max-w-sm flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-navy">Entrar</h1>
        <p className="text-ink/80">Acesso do atendente da oficina.</p>
      </header>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">E-mail</span>
          <input
            className="rounded border border-navy/30 bg-white px-3 py-2"
            type="email"
            autoComplete="username"
            aria-invalid={errors.email ? true : undefined}
            {...register("email")}
          />
          {errors.email && <span className="text-sm text-red-700">{errors.email.message}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold">Senha</span>
          <input
            className="rounded border border-navy/30 bg-white px-3 py-2"
            type="password"
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            {...register("password")}
          />
          {errors.password && <span className="text-sm text-red-700">{errors.password.message}</span>}
        </label>

        {serverError && (
          <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {serverError}
          </p>
        )}

        <button
          className="rounded bg-navy px-4 py-2 font-semibold text-paper disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </section>
  );
}
