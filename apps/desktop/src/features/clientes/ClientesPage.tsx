import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { formatPhone } from "@/lib/format";
import { ClienteForm } from "./ClienteForm";
import { searchClientes } from "./clientesApi";

// Espera o usuário parar de digitar antes de devolver o valor, para não consultar o banco a cada tecla.
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    // Limpeza: se o valor mudar de novo antes do prazo, cancela o timer anterior.
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function ClientesPage() {
  const [term, setTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const debouncedTerm = useDebouncedValue(term, 300);

  // useQuery: para buscar dados. A chave identifica a consulta; mudou o termo, busca de novo.
  const {
    data: clientes,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["clientes", debouncedTerm],
    queryFn: () => searchClientes(debouncedTerm),
  });

  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-navy">Clientes</h1>
          <p className="text-ink/80">
            Busque por nome, telefone ou CPF/CNPJ antes de cadastrar, para não duplicar.
          </p>
        </div>
        {!showForm && (
          <button
            className="rounded bg-navy px-4 py-2 font-semibold text-paper"
            type="button"
            onClick={() => setShowForm(true)}
          >
            Novo cliente
          </button>
        )}
      </header>

      {showForm && <ClienteForm onCreated={() => setShowForm(false)} onCancel={() => setShowForm(false)} />}

      <input
        className="rounded border border-navy/30 bg-white px-3 py-2"
        type="search"
        placeholder="Buscar cliente..."
        aria-label="Buscar cliente"
        value={term}
        onChange={(event) => setTerm(event.target.value)}
      />

      {isPending && <p className="text-ink/70">Carregando...</p>}
      {isError && (
        <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          Não foi possível carregar os clientes. Confira se você está logado.
        </p>
      )}
      {clientes && clientes.length === 0 && <p className="text-ink/70">Nenhum cliente encontrado.</p>}

      {clientes && clientes.length > 0 && (
        <ul className="flex flex-col divide-y divide-navy/10 rounded border border-navy/20 bg-white">
          {clientes.map((cliente) => (
            <li key={cliente.id} className="flex flex-col gap-0.5 px-4 py-3">
              <span className="font-semibold">{cliente.nome}</span>
              <span className="text-sm text-ink/70">
                WhatsApp {formatPhone(cliente.whatsapp)}
                {cliente.cpf_cnpj ? ` · ${cliente.cpf_cnpj}` : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
