interface ModulePlaceholderProps {
  title: string;
  description: string;
  useCases: string;
}

// Tela provisória de cada módulo. Quem assumir o módulo troca pelo componente real.
export function ModulePlaceholder({ title, description, useCases }: ModulePlaceholderProps) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-2xl font-bold text-navy">{title}</h1>
      <p className="text-ink/80">{description}</p>
      <p className="text-sm text-green-text">Casos de uso: {useCases}</p>
    </section>
  );
}
