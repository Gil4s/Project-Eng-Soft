import { STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import type { OrdemNaBancada } from "../bancada.model";
import { OrdemCartao } from "./OrdemCartao";

interface BancadaColunaProps {
  status: StatusOS;
  ordens: readonly OrdemNaBancada[];
  agora: Date;
  ordemMovendoId: string | null;
  transicoesPermitidas: (status: StatusOS) => readonly StatusOS[];
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
}

const COR_PONTO_COLUNA: Record<StatusOS, string> = {
  recebida: "bg-slate-400",
  diagnostico: "bg-sky-500",
  aguardando_aprovacao: "bg-amber-500",
  em_bancada: "bg-navy",
  aguardando_peca: "bg-orange-500",
  pronta: "bg-emerald-500",
  entregue: "bg-green-text",
  recusada: "bg-red-500",
};

export function BancadaColuna({
  status,
  ordens,
  agora,
  ordemMovendoId,
  transicoesPermitidas,
  onMover,
}: BancadaColunaProps) {
  const tituloId = `coluna-${status}-titulo`;

  return (
    <section
      aria-labelledby={tituloId}
      className="flex w-[17.5rem] shrink-0 flex-col gap-3 rounded-xl border border-border/90 bg-secondary/55 p-3 shadow-2xs sm:w-72"
    >
      <h2
        id={tituloId}
        className="flex items-center justify-between gap-2 border-b border-border/70 pb-2 text-sm font-semibold text-navy"
      >
        <span className="flex items-center gap-2 truncate">
          <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${COR_PONTO_COLUNA[status]}`} />
          <span className="truncate">{STATUS_OS_LABEL[status]}</span>
        </span>
        <span
          className="rounded-full border border-border bg-card px-2 py-0.5 text-xs font-semibold tabular-nums text-navy"
          aria-label={`${ordens.length} OS`}
        >
          {ordens.length}
        </span>
      </h2>

      {ordens.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border/80 py-5 text-center text-xs text-muted-foreground">
          Nenhuma OS.
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {ordens.map((ordem) => (
            <li key={ordem.id}>
              <OrdemCartao
                ordem={ordem}
                proximosStatus={transicoesPermitidas(ordem.status)}
                agora={agora}
                movendo={ordemMovendoId === ordem.id}
                desabilitado={ordemMovendoId !== null}
                onMover={onMover}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
