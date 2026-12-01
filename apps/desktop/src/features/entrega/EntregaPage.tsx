import { useState } from "react";
import type { MetodoPagamento } from "@costuraos/shared";
import { CheckCircle2, PackageCheck, RefreshCw } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChecklistDevolucaoCard } from "./components/ChecklistDevolucaoCard";
import { ListaOrdensEntrega, type FiltroEntrega } from "./components/ListaOrdensEntrega";
import { TermoGarantiaCard } from "./components/TermoGarantiaCard";
import type { CobrancaSandboxPendente, MetodoPagamentoSandbox, TermoGarantia } from "./entrega.model";
import {
  useConfirmarDevolucao,
  useConfirmarPagamento,
  useIniciarPagamentoSandbox,
  useOrdensParaEntrega,
} from "./useEntrega";

export interface EntregaPageProps {
  ordemId?: string;
  onAbrirWhatsApp?: (url: string) => Promise<void> | void;
  onImprimir?: () => void;
}

// Tela de Entrega (CSU11, CSU09, CSU10): fila de retirada, conferência de devolução, pagamento e garantia.
export function EntregaPage({ ordemId, onAbrirWhatsApp, onImprimir }: EntregaPageProps = {}) {
  const { data: ordens = [], isLoading, isError, error, refetch } = useOrdensParaEntrega();
  const confirmarDevolucao = useConfirmarDevolucao();
  const iniciarSandbox = useIniciarPagamentoSandbox();
  const confirmarPagamento = useConfirmarPagamento();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filtro, setFiltro] = useState<FiltroEntrega>("todas");
  const [selecionadaId, setSelecionadaId] = useState<string | null>(() => searchParams.get("os"));
  const [cobrancaPendente, setCobrancaPendente] = useState<CobrancaSandboxPendente | null>(null);
  const [termoEmitido, setTermoEmitido] = useState<TermoGarantia | null>(null);
  const [ultimaEntregueSemCobranca, setUltimaEntregueSemCobranca] = useState<string | null>(null);

  const ordensFiltradas = filtro === "todas" ? ordens : ordens.filter((ordem) => ordem.status === filtro);

  const ordemSelecionada = ordemId
    ? (ordens.find((ordem) => ordem.id === ordemId) ?? null)
    : (ordensFiltradas.find((ordem) => ordem.id === selecionadaId) ?? ordensFiltradas[0] ?? null);

  function limparEstadoTransacao() {
    confirmarDevolucao.reset();
    iniciarSandbox.reset();
    confirmarPagamento.reset();
    setCobrancaPendente(null);
  }

  async function handleConfirmarDevolucao(itensConferidos: readonly string[]) {
    if (!ordemSelecionada) return;

    try {
      const resultado = await confirmarDevolucao.mutateAsync({
        ordemId: ordemSelecionada.id,
        itensConferidos,
      });

      if (resultado.proximoPasso === "entregue_sem_cobranca") {
        setUltimaEntregueSemCobranca(resultado.numeroOs);
        setTermoEmitido(null);
        setCobrancaPendente(null);
        toast.success(
          `${resultado.numeroOs} devolvida e encerrada como Entregue (sem cobrança e sem termo de garantia).`,
        );
      } else {
        setUltimaEntregueSemCobranca(null);
        toast.success(`Devolução da ${resultado.numeroOs} conferida. Escolha a forma de pagamento abaixo.`);
      }
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "Não foi possível registrar a conferência de devolução.";
      toast.error(mensagem);
    }
  }

  async function handleIniciarSandbox(metodo: MetodoPagamentoSandbox) {
    if (!ordemSelecionada) return;

    confirmarPagamento.reset();
    try {
      const cobranca = await iniciarSandbox.mutateAsync({
        ordemId: ordemSelecionada.id,
        metodo,
      });
      setCobrancaPendente(cobranca);
      toast.info(
        metodo === "pix"
          ? `QR Code PIX Sandbox gerado para a ${ordemSelecionada.numero_os}.`
          : `Cobrança no Sandbox iniciada para a ${ordemSelecionada.numero_os}.`,
      );
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "Não foi possível iniciar a cobrança no Sandbox.";
      toast.error(mensagem);
    }
  }

  async function handleConfirmarPagamento(opcoes: {
    metodo: MetodoPagamento;
    idGatewaySandbox?: string | null;
    simularRecusa?: boolean;
  }) {
    if (!ordemSelecionada) return;

    try {
      const quitacao = await confirmarPagamento.mutateAsync({
        ordemId: ordemSelecionada.id,
        metodo: opcoes.metodo,
        idGatewaySandbox: opcoes.idGatewaySandbox,
        simularRecusa: opcoes.simularRecusa,
      });

      setCobrancaPendente(null);
      setUltimaEntregueSemCobranca(null);
      setTermoEmitido(quitacao.termoGarantia);
      toast.success(
        `${quitacao.numeroOs} quitada e entregue! Termo de garantia ${quitacao.termoGarantia.codigoTermo} emitido.`,
      );
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : "Não foi possível confirmar o pagamento.";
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
      <div
        role="alert"
        className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
      >
        <p>
          Não foi possível carregar a fila de entrega.{" "}
          {error instanceof Error ? error.message : "Tente novamente."}
        </p>
        <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          Tentar novamente
        </Button>
      </div>
    );
  }

  if (termoEmitido) {
    return (
      <TermoGarantiaCard
        termo={termoEmitido}
        onAbrirWhatsApp={onAbrirWhatsApp}
        onImprimir={onImprimir}
        onVoltarFila={() => {
          setTermoEmitido(null);
          limparEstadoTransacao();
        }}
      />
    );
  }

  const erroPagamento =
    confirmarPagamento.error instanceof Error
      ? confirmarPagamento.error.message
      : iniciarSandbox.error instanceof Error
        ? iniciarSandbox.error.message
        : null;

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

      {(ordemId ? !ordemSelecionada && !ultimaEntregueSemCobranca : ordens.length === 0) ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
            <PackageCheck className="size-8 text-navy/50" aria-hidden="true" />
            <p className="font-semibold text-navy">
              {ordemId ? "Este pedido não está aguardando retirada" : "Nenhuma máquina aguardando retirada"}
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              Quando uma ordem de serviço chegar ao status Pronta ou Recusada, ela aparecerá aqui para
              conferência de devolução.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className={ordemId ? "" : "grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]"}>
          {!ordemId && (
            <ListaOrdensEntrega
              ordens={ordens}
              filtro={filtro}
              onMudarFiltro={(novoFiltro) => {
                setFiltro(novoFiltro);
                limparEstadoTransacao();
              }}
              ordemSelecionadaId={ordemSelecionada?.id ?? null}
              onSelecionar={(id) => {
                setSelecionadaId(id);
                setSearchParams({ os: id }, { replace: true });
                limparEstadoTransacao();
              }}
            />
          )}

          {ordemSelecionada ? (
            <ChecklistDevolucaoCard
              key={`${ordemSelecionada.id}-${ordemSelecionada.checklist.conferido_devolucao_em ?? "pendente"}`}
              ordem={ordemSelecionada}
              enviandoDevolucao={confirmarDevolucao.isPending}
              erroDevolucao={
                confirmarDevolucao.error instanceof Error ? confirmarDevolucao.error.message : null
              }
              onConfirmarDevolucao={(itens) => {
                void handleConfirmarDevolucao(itens);
              }}
              cobrancaPendente={cobrancaPendente}
              iniciandoSandbox={iniciarSandbox.isPending}
              confirmandoPagamento={confirmarPagamento.isPending}
              erroPagamento={erroPagamento}
              onIniciarSandbox={(metodo) => {
                void handleIniciarSandbox(metodo);
              }}
              onConfirmarPagamento={(opcoes) => {
                void handleConfirmarPagamento(opcoes);
              }}
              onLimparCobranca={() => {
                setCobrancaPendente(null);
                iniciarSandbox.reset();
                confirmarPagamento.reset();
              }}
            />
          ) : (
            !ordemId && (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  Selecione uma ordem de serviço na fila à esquerda para conferir a devolução.
                </CardContent>
              </Card>
            )
          )}
        </div>
      )}
    </div>
  );
}
