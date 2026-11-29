import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { clienteSchema, toNovoCliente, type ClienteFormData } from "./clienteSchema";
import { createCliente } from "./clientesApi";

interface ClienteFormProps {
  onCreated: () => void;
  onCancel: () => void;
}

const inputClass = "rounded border border-navy/30 bg-white px-3 py-2";

export function ClienteForm({ onCreated, onCancel }: ClienteFormProps) {
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClienteFormData>({
    resolver: zodResolver(clienteSchema),
    defaultValues: { nome: "", celular: "", cpf_cnpj: "", endereco: "" },
  });

  // useMutation: para ações que alteram dados (inserir, atualizar, apagar).
  const mutation = useMutation({
    mutationFn: createCliente,
    onSuccess: async () => {
      // Avisa o TanStack Query que a lista de clientes ficou velha, para ele buscar de novo.
      await queryClient.invalidateQueries({ queryKey: ["clientes"] });
      onCreated();
    },
  });

  function onSubmit(data: ClienteFormData) {
    mutation.mutate(toNovoCliente(data));
  }

  return (
    <form
      className="flex flex-col gap-4 rounded border border-navy/20 bg-white p-4"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <h2 className="text-lg font-bold text-navy">Novo cliente</h2>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Nome</span>
        <input className={inputClass} autoComplete="off" {...register("nome")} />
        {errors.nome && <span className="text-sm text-red-700">{errors.nome.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Celular com DDD (WhatsApp)</span>
        <input
          className={inputClass}
          inputMode="tel"
          placeholder="(84) 99999-1234"
          {...register("celular")}
        />
        {errors.celular && <span className="text-sm text-red-700">{errors.celular.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">CPF/CNPJ (opcional)</span>
        <input className={inputClass} inputMode="numeric" {...register("cpf_cnpj")} />
        {errors.cpf_cnpj && <span className="text-sm text-red-700">{errors.cpf_cnpj.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold">Endereço (opcional)</span>
        <input className={inputClass} {...register("endereco")} />
        {errors.endereco && <span className="text-sm text-red-700">{errors.endereco.message}</span>}
      </label>

      {mutation.isError && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          Não foi possível salvar o cliente. Confira se você está logado e tente de novo.
        </p>
      )}

      <div className="flex gap-3">
        <button
          className="rounded bg-navy px-4 py-2 font-semibold text-paper disabled:opacity-60"
          type="submit"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? "Salvando..." : "Salvar cliente"}
        </button>
        <button className="rounded border border-navy/30 px-4 py-2" type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
