import { Link } from "react-router";
import { cn } from "../../../lib/utils";
import type { OrdemParaOrcamento, StatusOrcamento } from "../orcamento.model";

interface ListaOrdensOrcamentoProps {
  ordens: readonly OrdemParaOrcamento[];
  selecionadaId: string | null;
}

const GRUPOS: { status: StatusOrcamento; titulo: string; vazio: string }[] = [
  { status: "diagnostico", titulo: "Laudo a fazer", vazio: "Nenhuma OS em diagnóstico." },
  { status: "aguardando_aprovacao", titulo: "Aguardando o cliente", vazio: "Nenhum orçamento pendente." },
];

export function ListaOrdensOrcamento({ ordens, selecionadaId }: ListaOrdensOrcamentoProps) {
  return (
    <nav aria-label="OS para laudo e orçamento" className="flex flex-col gap-5">
      {GRUPOS.map(({ status, titulo, vazio }) => {
        const doGrupo = ordens.filter((ordem) => ordem.status === status);
        const tituloId = `grupo-${status}-titulo`;
        return (
          <section key={status} aria-labelledby={tituloId} className="flex flex-col gap-2">
            <h2 id={tituloId} className="text-sm font-semibold uppercase tracking-wide text-ink/70">
              {titulo} ({doGrupo.length})
            </h2>
            {doGrupo.length === 0 ? (
              <p className="text-sm text-ink/60">{vazio}</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {doGrupo.map((ordem) => {
                  const selecionada = ordem.id === selecionadaId;
                  return (
                    <li key={ordem.id}>
                      <Link
                        to={{ search: `?os=${encodeURIComponent(ordem.id)}` }}
                        aria-current={selecionada ? "page" : undefined}
                        className={cn(
                          "flex flex-col rounded-md border px-3 py-2 hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                          selecionada ? "border-navy bg-navy/5" : "border-ink/10 bg-white",
                        )}
                      >
                        <span className="font-semibold text-navy">{ordem.numero_os}</span>
                        <span className="text-sm">{ordem.cliente_nome}</span>
                        <span className="text-xs text-ink/70">{ordem.maquina}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </nav>
  );
}
