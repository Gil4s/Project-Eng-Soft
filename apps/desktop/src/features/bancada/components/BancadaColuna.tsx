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
      className="flex w-72 shrink-0 flex-col gap-3 rounded-lg bg-navy/5 p-3"
    >
      <h2 id={tituloId} className="flex items-center justify-between font-semibold text-navy">
        {STATUS_OS_LABEL[status]}
        <span className="rounded-full bg-white px-2 text-sm" aria-label={`${ordens.length} OS`}>
          {ordens.length}
        </span>
      </h2>

      {ordens.length === 0 ? (
        <p className="text-sm text-ink/60">Nenhuma OS.</p>
      ) : (
        <ul className="flex flex-col gap-2">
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
