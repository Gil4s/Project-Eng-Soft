import { ModulePlaceholder } from "@/components/ModulePlaceholder";

export function BancadaPage() {
  return (
    <ModulePlaceholder
      title="Bancada"
      description="Painel Kanban das OS por status, com alerta de lotação por horas do dia e por máquinas na oficina."
      useCases="CSU05"
    />
  );
}
