import { zodResolver } from "@hookform/resolvers/zod";
import type { Cliente } from "@costuraos/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCpfCnpj, formatCpfCnpjInput, formatPhone, formatPhoneInput } from "@/lib/format";
import { clienteSchema, toNovoCliente, type ClienteFormData } from "./clienteSchema";
import { createCliente, updateCliente } from "./clientesApi";

interface ClienteFormProps {
  clienteInicial?: Cliente | null;
  onSaved: (cliente: Cliente) => void;
  onCancel: () => void;
}

export function ClienteForm({ clienteInicial = null, onSaved, onCancel }: ClienteFormProps) {
  const queryClient = useQueryClient();
  const editando = Boolean(clienteInicial);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
    defaultValues: clienteInicial
      ? {
          nome: clienteInicial.nome,
          celular: formatPhone(clienteInicial.whatsapp || clienteInicial.telefone),
          cpf_cnpj: clienteInicial.cpf_cnpj ? formatCpfCnpj(clienteInicial.cpf_cnpj) : "",
          endereco: clienteInicial.endereco ?? "",
        }
      : { nome: "", celular: "", cpf_cnpj: "", endereco: "" },
  });

  const mutation = useMutation({
    mutationFn: (payload: ReturnType<typeof toNovoCliente>) =>
      clienteInicial ? updateCliente(clienteInicial.id, payload) : createCliente(payload),
    onSuccess: async (cliente) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["clientes"] }),
        queryClient.invalidateQueries({ queryKey: ["maquinas", "clientes"] }),
        queryClient.invalidateQueries({ queryKey: ["ordens", "clientes"] }),
      ]);
      toast.success(editando ? "Dados do cliente atualizados." : "Cliente cadastrado com sucesso.");
      onSaved(cliente);
    },
  });

  function onSubmit(data: ClienteFormData) {
    mutation.mutate(toNovoCliente(data));
  }

  const celularField = register("celular");
  const cpfCnpjField = register("cpf_cnpj");

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cliente-nome">Nome completo</Label>
        <Input
          id="cliente-nome"
          autoComplete="off"
          placeholder="Ex.: Maria do Carmo Silva"
          aria-invalid={errors.nome ? true : undefined}
          {...register("nome")}
        />
        {errors.nome && <span className="text-xs font-medium text-destructive">{errors.nome.message}</span>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cliente-celular">Celular com DDD (WhatsApp)</Label>
          <Input
            id="cliente-celular"
            inputMode="tel"
            placeholder="(84) 99999-1234"
            aria-invalid={errors.celular ? true : undefined}
            {...celularField}
            onChange={(event) => {
              const formatado = formatPhoneInput(event.target.value);
              setValue("celular", formatado, { shouldValidate: Boolean(errors.celular) });
            }}
          />
          {errors.celular && (
            <span className="text-xs font-medium text-destructive">{errors.celular.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cliente-cpf-cnpj">CPF/CNPJ (opcional)</Label>
          <Input
            id="cliente-cpf-cnpj"
            inputMode="numeric"
            placeholder="000.000.000-00"
            aria-invalid={errors.cpf_cnpj ? true : undefined}
            {...cpfCnpjField}
            onChange={(event) => {
              const formatado = formatCpfCnpjInput(event.target.value);
              setValue("cpf_cnpj", formatado, { shouldValidate: Boolean(errors.cpf_cnpj) });
            }}
          />
          {errors.cpf_cnpj && (
            <span className="text-xs font-medium text-destructive">{errors.cpf_cnpj.message}</span>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="cliente-endereco">Endereço (opcional)</Label>
        <Input
          id="cliente-endereco"
          placeholder="Ex.: Rua das Flores, 120, Mossoró/RN"
          aria-invalid={errors.endereco ? true : undefined}
          {...register("endereco")}
        />
        {errors.endereco && (
          <span className="text-xs font-medium text-destructive">{errors.endereco.message}</span>
        )}
      </div>

      {mutation.isError && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
          Não foi possível salvar o cliente. Confira sua conexão e sessão e tente novamente.
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? "Salvando…" : editando ? "Salvar alterações" : "Salvar cliente"}
        </Button>
      </div>
    </form>
  );
}
