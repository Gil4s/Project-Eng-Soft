import { ModulePlaceholder } from "@/components/ModulePlaceholder";

export function ClientesPage() {
  return (
    <ModulePlaceholder
      title="Clientes"
      description="Buscar o cliente por telefone, nome ou CPF/CNPJ e cadastrar quando não existir."
      useCases="CSU01"
    />
  );
}
