import { useState } from "react";
import { CheckCircle2, PackageCheck } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { ChecklistDevolucaoCard } from "./components/ChecklistDevolucaoCard";
import { ListaOrdensEntrega, type FiltroEntrega } from "./components/ListaOrdensEntrega";
import { useConfirmarDevolucao, useOrdensParaEntrega } from "./useEntrega";

// Tela de Entrega (CSU11 — Card #52): fila de OS prontas/recusadas e conferência de devolução (RN01).
export function EntregaPage() {
  const { data: ordens = [], isLoading, isError, error } = useOrdensParaEntrega();
  const confirmarDevolucao = useConfirmarDevolucao();

  const [filtro, setFiltro] = useState<FiltroEntrega>("todas");
  const [selecionadaId, setSelecionadaId] = useState<string | null>(null);
  const [ultimaEntregueSemCobranca, setUltimaEntregueSemCobranca] = useState<string | null>(null);

  const ordensFiltradas = filtro === "todas" ? ordens : ordens.filter((ordem) => ordem.status === filtro);

  const ordemSelecionada =
    ordensFiltradas.find((ordem) => ordem.id === selecionadaId) ?? ordensFiltradas[0] ?? null;

  async function handleConfirmarDevolucao(itensConferidos: readonly string[]) {
    if (!ordemSelecionada) return;

    try {
      const resultado = await confirmarDevolucao.mutateAsync({
        ordemId: ordemSelecionada.id,
        itensConferidos,
      });

      if (resultado.proximoPasso === "entregue_sem_cobranca") {
        setUltimaEntregueSemCobranca(resultado.numeroOs);
        toast.success(
          `${resultado.numeroOs} devolvida e encerrada como Entregue (sem cobrança e sem termo de garantia).`,
        );
      } else {
        setUltimaEntregueSemCobranca(null);
        toast.success(
          `Devolução da ${resultado.numeroOs} conferida. Siga para pagamento e emissão da garantia.`,
        );
      }
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "Não foi possível registrar a conferência de devolução.";
      toast.error(mensagem);
    }
  }

  if (isLoading) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando ordens aguardando entrega…
      </p>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Não foi possível carregar a fila de entrega.{" "}
        {error instanceof Error ? error.message : "Tente novamente."}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {ultimaEntregueSemCobranca && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong>{ultimaEntregueSemCobranca}</strong> devolvida ao cliente e marcada como{" "}
            <strong>Entregue</strong> sem cobrança e sem termo de garantia (OS recusada).
          </span>
        </div>
      )}

      {ordens.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <PackageCheck className="size-8 text-navy/50" aria-hidden="true" />
            <p className="font-semibold text-navy">Nenhuma máquina aguardando retirada</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Quando uma ordem de serviço chegar ao status Pronta ou Recusada, ela aparecerá aqui para
              conferência de devolução.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
          <ListaOrdensEntrega
            ordens={ordens}
            filtro={filtro}
            onMudarFiltro={(novoFiltro) => {
              setFiltro(novoFiltro);
              confirmarDevolucao.reset();
            }}
            ordemSelecionadaId={ordemSelecionada?.id ?? null}
            onSelecionar={(id) => {
              setSelecionadaId(id);
              confirmarDevolucao.reset();
            }}
          />

          {ordemSelecionada ? (
            <ChecklistDevolucaoCard
              key={`${ordemSelecionada.id}-${ordemSelecionada.checklist.conferido_devolucao_em ?? "pendente"}`}
              ordem={ordemSelecionada}
              enviando={confirmarDevolucao.isPending}
              erroEnvio={confirmarDevolucao.error instanceof Error ? confirmarDevolucao.error.message : null}
              onConfirmarDevolucao={(itens) => {
                void handleConfirmarDevolucao(itens);
              }}
            />
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Selecione uma ordem de serviço na fila à esquerda para conferir a devolução.
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
