import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card size="sm" className="h-fit">
      <CardContent>
        <nav aria-label="OS para laudo e orçamento" className="flex flex-col gap-5">
          {GRUPOS.map(({ status, titulo, vazio }) => {
            const doGrupo = ordens.filter((ordem) => ordem.status === status);
            const tituloId = `grupo-${status}-titulo`;
            return (
              <section key={status} aria-labelledby={tituloId} className="flex flex-col gap-2">
                <h2
                  id={tituloId}
                  className="text-xs font-semibold tracking-wider text-muted-foreground uppercase"
                >
                  {titulo} ({doGrupo.length})
                </h2>
                {doGrupo.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                    {vazio}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-1.5">
                    {doGrupo.map((ordem) => {
                      const selecionada = ordem.id === selecionadaId;
                      return (
                        <li key={ordem.id}>
                          <Link
                            to={{ search: `?os=${encodeURIComponent(ordem.id)}` }}
                            aria-current={selecionada ? "page" : undefined}
                            className={cn(
                              "flex flex-col gap-0.5 rounded-xl border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
                              selecionada
                                ? "border-navy bg-navy/6 ring-1 ring-navy/20"
                                : "border-border bg-paper hover:border-navy/30 hover:bg-muted/50",
                            )}
                          >
                            <span className="font-mono text-sm font-bold text-navy">{ordem.numero_os}</span>
                            <span className="truncate text-sm font-medium text-ink">
                              {ordem.cliente_nome}
                            </span>
                            <span className="truncate text-xs text-muted-foreground">{ordem.maquina}</span>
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
      </CardContent>
    </Card>
  );
}
