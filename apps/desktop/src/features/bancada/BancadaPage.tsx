import { STATUS_OS, STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import { LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import { agruparPorStatus, type OrdemNaBancada } from "./bancada.model";
import { useBancadaGateway } from "./bancada.context";
import { AvisoCapacidade } from "./components/AvisoCapacidade";
import { BancadaColuna } from "./components/BancadaColuna";
import { useCapacidadeDaBancada, useMoverOrdem, useOrdensDaBancada } from "./useBancada";

// CSU05 — Gerenciar fila de bancada: uma coluna por status, mover só para o próximo status
// permitido (RN03, RN04) e aviso de lotação (RN05).
export function BancadaPage() {
  const gateway = useBancadaGateway();
  const ordensQuery = useOrdensDaBancada();
  const capacidadeQuery = useCapacidadeDaBancada();
  const moverOrdem = useMoverOrdem();
  const [mensagem, setMensagem] = useState<string | null>(null);

  const colunas = useMemo(() => agruparPorStatus(ordensQuery.data ?? []), [ordensQuery.data]);
  // "Agora" de quando os dados chegaram: o atraso é calculado sobre a mesma foto do painel.
  // Os cartões só aparecem depois que os dados chegam, então dataUpdatedAt já está preenchido.
  const agora = useMemo(() => new Date(ordensQuery.dataUpdatedAt), [ordensQuery.dataUpdatedAt]);

  function handleMover(ordem: OrdemNaBancada, novoStatus: StatusOS) {
    setMensagem(null);
    moverOrdem.mutate(
      { ordemId: ordem.id, novoStatus },
      {
        onSuccess: () => setMensagem(`${ordem.numero_os} movida para ${STATUS_OS_LABEL[novoStatus]}.`),
      },
    );
  }

  return (
    <section className="flex flex-col gap-6" aria-labelledby="bancada-titulo">
      <header className="flex flex-col gap-1">
        <h1 id="bancada-titulo" className="text-2xl font-bold text-navy">
          Bancada
        </h1>
        <p className="text-ink/80">Acompanhe as OS por status e mova cada uma para a próxima etapa.</p>
      </header>

      {capacidadeQuery.data && <AvisoCapacidade capacidade={capacidadeQuery.data} />}

      <div aria-live="polite" className="sr-only">
        {mensagem}
      </div>
      {moverOrdem.isError && (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800">
          Não foi possível mover a OS. {moverOrdem.error.message}
        </p>
      )}

      {ordensQuery.isPending ? (
        <p className="flex items-center gap-2 text-ink/70" role="status">
          <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          Carregando as OS da bancada…
        </p>
      ) : ordensQuery.isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2 rounded-md border border-red-300 bg-red-50 p-4"
        >
          <p className="text-red-800">Não foi possível carregar as OS. {ordensQuery.error.message}</p>
          <button
            type="button"
            onClick={() => void ordensQuery.refetch()}
            className="rounded bg-navy px-3 py-1.5 text-paper hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
          >
            Tentar de novo
          </button>
        </div>
      ) : ordensQuery.data.length === 0 ? (
        <p className="rounded-md border border-dashed border-ink/20 p-6 text-center text-ink/70">
          Nenhuma OS na bancada. As OS abertas no balcão aparecem aqui.
        </p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUS_OS.map((status) => (
            <BancadaColuna
              key={status}
              status={status}
              ordens={colunas[status]}
              agora={agora}
              ordemMovendoId={moverOrdem.isPending ? moverOrdem.variables.ordemId : null}
              transicoesPermitidas={(atual) => gateway.transicoesPermitidas(atual)}
              onMover={handleMover}
            />
          ))}
        </div>
      )}
    </section>
  );
}
