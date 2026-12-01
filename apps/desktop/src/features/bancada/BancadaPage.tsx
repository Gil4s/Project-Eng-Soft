import { STATUS_OS_LABEL, type StatusOS } from "@costuraos/shared";
import { Archive, ClipboardPlus, LoaderCircle, RefreshCw, Search } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { AbrirServicoDialog } from "@/features/ordens/components/AbrirServicoDialog";
import {
  COLUNAS_BANCADA_SIMPLIFICADA,
  agruparPorColunaSimplificada,
  estaAtrasada,
  formatarMinutos,
  motivoSemDestino,
  precisaIniciarDiagnosticoParaOrcamento,
  type ColunaBancadaSimplificada,
  type OrdemNaBancada,
} from "./bancada.model";
import { useBancadaGateway } from "./bancada.context";
import { AvisoCapacidade } from "./components/AvisoCapacidade";
import { BancadaColuna } from "./components/BancadaColuna";
import { RastroArraste } from "./components/RastroArraste";
import { useArrasteDeCartao, type SessaoArraste } from "./useArrasteDeCartao";
import { useCapacidadeDaBancada, useMoverOrdem, useOrdensDaBancada } from "./useBancada";

type FiltroRapido = "todas" | "rapido_40min" | "complexo_4h" | "atrasadas";

function estadoDaColuna(sessao: SessaoArraste | null, coluna: ColunaBancadaSimplificada) {
  if (!sessao) return undefined;
  if (coluna === sessao.colunaOrigem) return "origem" as const;
  if (!sessao.colunasValidas.includes(coluna)) return "invalida" as const;
  return sessao.colunaAlvo === coluna ? ("alvo" as const) : ("valida" as const);
}

// CSU05 — Bancada simplificada em 4 colunas espaçosas com scroll vertical individual por coluna
// e abertura de serviço em modal sobreposto.
export function BancadaPage() {
  const gateway = useBancadaGateway();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const ordensQuery = useOrdensDaBancada();
  const capacidadeQuery = useCapacidadeDaBancada();
  const moverOrdem = useMoverOrdem();

  const [mensagem, setMensagem] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroRapido>("todas");
  const [finalizadasAberto, setFinalizadasAberto] = useState(false);

  const abrirPelaUrl = searchParams.get("abrirServico") === "1";
  const [modalServicoAberto, setModalServicoAberto] = useState(abrirPelaUrl);
  const modalAberto = modalServicoAberto || abrirPelaUrl;

  const clienteIdUrl = searchParams.get("clienteId") ?? undefined;
  const equipamentoIdUrl = searchParams.get("equipamentoId") ?? undefined;
  const diaUrl = searchParams.get("dia") ?? undefined;

  function fecharModalServico() {
    setModalServicoAberto(false);
    if (abrirPelaUrl) {
      setSearchParams({}, { replace: true });
    }
  }

  // "Agora" de quando os dados chegaram: o atraso é calculado sobre a mesma foto do painel.
  const agora = useMemo(() => new Date(ordensQuery.dataUpdatedAt), [ordensQuery.dataUpdatedAt]);

  const ordensFiltradas = useMemo(() => {
    const todas = ordensQuery.data ?? [];
    const termo = busca.trim().toLowerCase();

    return todas.filter((ordem) => {
      if (filtro === "rapido_40min" && ordem.classificacao_tempo !== "rapido_40min") return false;
      if (filtro === "complexo_4h" && ordem.classificacao_tempo !== "complexo_4h") return false;
      if (filtro === "atrasadas" && !estaAtrasada(ordem, agora)) return false;

      if (!termo) return true;
      return [ordem.numero_os, ordem.cliente_nome, ordem.maquina].some((campo) =>
        campo.toLowerCase().includes(termo),
      );
    });
  }, [ordensQuery.data, busca, filtro, agora]);

  const { ativas, finalizadas } = useMemo(
    () => agruparPorColunaSimplificada(ordensFiltradas),
    [ordensFiltradas],
  );

  function handleMover(ordem: OrdemNaBancada, novoStatus: StatusOS) {
    setMensagem(null);
    moverOrdem.mutate(
      { ordemId: ordem.id, novoStatus },
      {
        onSuccess: () => {
          const texto = `${ordem.numero_os} movida para ${STATUS_OS_LABEL[novoStatus]}.`;
          setMensagem(texto);
          toast.success(texto);
        },
        onError: (erro) => {
          toast.error(erro instanceof Error ? erro.message : "Não foi possível mover o serviço.");
        },
      },
    );
  }

  const transicoesDaOrdem = useCallback((atual: StatusOS) => gateway.transicoesPermitidas(atual), [gateway]);
  const { sessao, iniciar } = useArrasteDeCartao({
    desabilitado: moverOrdem.isPending,
    transicoesPermitidas: transicoesDaOrdem,
    onSoltar: handleMover,
    onSoltarFora: (ordem) => toast.info(motivoSemDestino(ordem.status)),
  });

  function handleAbrirOrcamento(ordem: OrdemNaBancada) {
    if (!precisaIniciarDiagnosticoParaOrcamento(ordem.status)) {
      navigate(`/orcamento?os=${encodeURIComponent(ordem.id)}`);
      return;
    }

    // Avança automaticamente de Recebida -> Em Diagnóstico em 1 clique para simplificar o balcão.
    setMensagem(null);
    moverOrdem.mutate(
      { ordemId: ordem.id, novoStatus: "diagnostico" },
      {
        onSuccess: () => {
          setMensagem(`${ordem.numero_os} movida para Em Diagnóstico.`);
          navigate(`/orcamento?os=${encodeURIComponent(ordem.id)}`);
        },
        onError: (erro) => {
          toast.error(erro instanceof Error ? erro.message : "Não foi possível iniciar o orçamento.");
        },
      },
    );
  }

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-hidden" aria-label="Bancada">
      {capacidadeQuery.data && <AvisoCapacidade capacidade={capacidadeQuery.data} />}

      {/* Barra única de filtros + botão GRANDE de Abrir Serviço */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 shadow-2xs">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar OS, cliente ou máquina…"
              aria-label="Filtrar serviços na bancada"
              className="h-9 pl-9"
            />
          </div>

          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label="Filtros rápidos da bancada"
          >
            {(
              [
                ["todas", "Todas"],
                ["rapido_40min", "Rápido"],
                ["complexo_4h", "Complexo"],
                ["atrasadas", "Atrasadas"],
              ] as const
            ).map(([chave, rotulo]) => (
              <Button
                key={chave}
                type="button"
                size="sm"
                variant={filtro === chave ? "default" : "outline"}
                onClick={() => setFiltro(chave)}
              >
                {rotulo}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFinalizadasAberto(true)}
            title="Consultar serviços entregues ou recusados"
          >
            <Archive aria-hidden="true" className="size-3.5" />
            Finalizadas
            <span className="rounded-full bg-secondary px-1.5 py-0.2 text-[11px] font-bold text-navy tabular-nums">
              {finalizadas.length}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-9"
            aria-label="Atualizar bancada"
            title="Atualizar bancada"
            disabled={ordensQuery.isFetching}
            onClick={() => {
              void ordensQuery.refetch();
              void capacidadeQuery.refetch();
            }}
          >
            <RefreshCw
              aria-hidden="true"
              className={`size-4 ${ordensQuery.isFetching ? "animate-spin" : ""}`}
            />
          </Button>

          <Button
            type="button"
            onClick={() => setModalServicoAberto(true)}
            className="h-11 gap-2 rounded-xl bg-navy px-5 text-sm font-bold text-paper shadow-sm ring-2 ring-green/35 transition-[background-color,transform,box-shadow] duration-150 hover:bg-navy/92 hover:shadow-md active:scale-[0.98]"
          >
            <ClipboardPlus className="size-5 text-green" aria-hidden="true" />
            Abrir Serviço
          </Button>
        </div>
      </div>

      <div aria-live="polite" className="sr-only">
        {mensagem}
      </div>

      {moverOrdem.isError && (
        <p
          role="alert"
          className="shrink-0 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          Não foi possível atualizar o serviço. {moverOrdem.error.message}
        </p>
      )}

      {ordensQuery.isPending ? (
        <div className="flex flex-1 items-center justify-center">
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <LoaderCircle
              className="size-5 animate-spin text-navy motion-reduce:animate-none"
              aria-hidden="true"
            />
            Carregando a bancada…
          </p>
        </div>
      ) : ordensQuery.isError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm"
        >
          <p className="text-red-800">Não foi possível carregar os serviços. {ordensQuery.error.message}</p>
          <Button type="button" size="sm" onClick={() => void ordensQuery.refetch()}>
            Tentar de novo
          </Button>
        </div>
      ) : ordensQuery.data.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card p-10 text-center">
          <p className="text-sm font-medium text-navy">
            Nenhum serviço na bancada. Os serviços abertos no balcão aparecem aqui.
          </p>
          <Button
            type="button"
            size="lg"
            onClick={() => setModalServicoAberto(true)}
            className="h-11 gap-2 rounded-xl bg-navy px-5 text-sm font-bold text-paper hover:bg-navy/90"
          >
            <ClipboardPlus className="size-5 text-green" aria-hidden="true" />
            Abrir primeiro serviço
          </Button>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto select-none md:grid-cols-2 lg:grid-cols-4 lg:overflow-hidden">
          {COLUNAS_BANCADA_SIMPLIFICADA.map((coluna) => (
            <BancadaColuna
              key={coluna}
              coluna={coluna}
              ordens={ativas[coluna]}
              agora={agora}
              ordemMovendoId={moverOrdem.isPending ? moverOrdem.variables.ordemId : null}
              transicoesPermitidas={(atual) => gateway.transicoesPermitidas(atual)}
              onMover={handleMover}
              onAbrirOrcamento={handleAbrirOrcamento}
              estadoArraste={estadoDaColuna(sessao, coluna)}
              ordemArrastadaId={sessao?.ordem.id}
              onIniciarArraste={iniciar}
            />
          ))}
        </div>
      )}

      {sessao && <RastroArraste sessao={sessao} />}

      {/* Modal de serviços finalizados (Entregue / Recusada) */}
      <Dialog open={finalizadasAberto} onOpenChange={setFinalizadasAberto}>
        <DialogContent className="flex max-h-[82dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="shrink-0 border-b border-border bg-paper px-6 py-4">
            <DialogTitle className="flex items-center gap-2 text-navy">
              <Archive className="size-4 text-navy" aria-hidden="true" />
              Serviços finalizados ({finalizadas.length})
            </DialogTitle>
            <DialogDescription>
              Ordens já entregues ou com orçamento recusado (retirada pela tela de Entrega).
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
            {finalizadas.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nenhum serviço entregue ou recusado no filtro atual.
              </p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {finalizadas.map((ordem) => (
                  <li
                    key={ordem.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-navy">{ordem.numero_os}</p>
                      <p className="truncate font-semibold text-ink">{ordem.cliente_nome}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ordem.maquina} · {formatarMinutos(ordem.duracao_prevista_min)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusOSBadge status={ordem.status} />
                      {ordem.status === "recusada" && (
                        <Link
                          to={`/entrega?os=${encodeURIComponent(ordem.id)}`}
                          onClick={() => setFinalizadasAberto(false)}
                          className="rounded-lg bg-navy/8 px-2.5 py-1 text-xs font-semibold text-navy hover:bg-navy/15"
                        >
                          Entrega →
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal sobreposto Abrir Serviço */}
      <AbrirServicoDialog
        open={modalAberto}
        onOpenChange={(aberto) => {
          if (aberto) setModalServicoAberto(true);
          else fecharModalServico();
        }}
        clienteIdInicial={clienteIdUrl}
        equipamentoIdInicial={equipamentoIdUrl}
        previsaoDiaInicial={diaUrl}
        onSucesso={() => {
          void ordensQuery.refetch();
          void capacidadeQuery.refetch();
        }}
      />
    </section>
  );
}
