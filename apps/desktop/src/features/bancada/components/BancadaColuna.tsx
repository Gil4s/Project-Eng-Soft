import type { StatusOS } from "@costuraos/shared";
import type { PointerEvent as ReactPointerEvent } from "react";
import { COLUNA_BANCADA_LABEL, type ColunaBancadaSimplificada, type OrdemNaBancada } from "../bancada.model";
import { OrdemCartao } from "./OrdemCartao";

interface BancadaColunaProps {
  coluna: ColunaBancadaSimplificada;
  ordens: readonly OrdemNaBancada[];
  agora: Date;
  ordemMovendoId: string | null;
  transicoesPermitidas: (status: StatusOS) => readonly StatusOS[];
  onMover: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
  onAbrirOrcamento: (ordem: OrdemNaBancada) => void;
  // Situação da coluna durante um arraste: de onde saiu, onde pode soltar e onde está agora.
  estadoArraste?: "origem" | "valida" | "alvo" | "invalida";
  ordemArrastadaId?: string | null;
  onIniciarArraste?: (
    evento: ReactPointerEvent<HTMLElement>,
    ordem: OrdemNaBancada,
    coluna: ColunaBancadaSimplificada,
  ) => void;
}

const COR_PONTO_COLUNA: Record<ColunaBancadaSimplificada, string> = {
  entrada_orcamento: "bg-sky-500",
  em_conserto: "bg-navy",
  aguardando_peca: "bg-orange-500",
  pronta: "bg-emerald-500",
};

export function BancadaColuna({
  coluna,
  ordens,
  agora,
  ordemMovendoId,
  transicoesPermitidas,
  onMover,
  onAbrirOrcamento,
  estadoArraste,
  ordemArrastadaId,
  onIniciarArraste,
}: BancadaColunaProps) {
  const tituloId = `coluna-${coluna}-titulo`;

  return (
    <section
      aria-labelledby={tituloId}
      data-coluna={coluna}
      data-arraste={estadoArraste}
      className="bancada-coluna flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border/90 bg-secondary/50 shadow-2xs"
    >
      <header className="shrink-0 border-b border-border/75 bg-secondary/80 px-3 py-2.5">
        <h2 id={tituloId} className="flex items-center justify-between gap-2 text-sm font-semibold text-navy">
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${COR_PONTO_COLUNA[coluna]}`}
            />
            <span className="truncate">{COLUNA_BANCADA_LABEL[coluna]}</span>
          </span>
          <span
            className="shrink-0 rounded-full border border-border bg-card px-2 py-0.5 text-xs font-bold text-navy tabular-nums"
            aria-label={`${ordens.length} serviços`}
          >
            {ordens.length}
          </span>
        </h2>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2.5">
        {ordens.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border/80 py-6 text-center text-xs text-muted-foreground">
            Nenhum serviço nesta etapa.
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
                  onAbrirOrcamento={onAbrirOrcamento}
                  arrastando={ordemArrastadaId === ordem.id}
                  onIniciarArraste={
                    onIniciarArraste
                      ? (evento, arrastada) => onIniciarArraste(evento, arrastada, coluna)
                      : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
