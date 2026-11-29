import { useEffect, useState } from "react";
import { TIPO_MAQUINA_LABEL, TIPO_TEMPO_LABEL } from "@costuraos/shared";
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  MessageCircle,
  Printer,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { toast } from "sonner";
import {
  montarLinkWaMe,
  montarMensagemAberturaOsWhatsApp,
  normalizarWhatsAppBrasil,
} from "@/application/whatsappMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { extrairItensChecklistEntrada, formatarData, formatarMoeda } from "@/features/entrega/entrega.model";
import { abrirLinkExterno } from "@/lib/abrirLinkExterno";
import { formatPhone } from "@/lib/format";
import { EtiquetaBalcaoDialog } from "./components/EtiquetaBalcaoDialog";
import type { ChecklistEntradaInput, OrdemAbertaResumo } from "./ordens.gateway";
import {
  useAbrirOrdem,
  useClientesAberturaOs,
  useEquipamentosCliente,
  useLotacaoAberturaOs,
  useServicosAtivos,
  useSugestaoDiaBancada,
} from "./useOrdens";

const CHECKLIST_INICIAL: ChecklistEntradaInput = {
  pedal_eletrico: true,
  cabo_forca: true,
  caixa_bobina: false,
  quantidade_bobinas: 0,
  calcador_instalado: true,
  calcadores_adicionais: "",
  bastidores_bordar: "",
  outros_itens: "",
};

function formatarDiaIsoPtBr(diaIso: string | null): string | null {
  if (!diaIso) return null;
  const partes = diaIso.split("-").map(Number);
  if (partes.length !== 3 || partes.some(Number.isNaN)) return diaIso;
  const data = new Date(partes[0]!, partes[1]! - 1, partes[2]!);
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(data);
}

function diaIsoParaTimestamp(diaIso: string): string | null {
  const limpo = diaIso.trim();
  if (!limpo) return null;
  const data = new Date(`${limpo}T17:00:00`);
  if (Number.isNaN(data.getTime())) return null;
  return data.toISOString();
}

export interface OrdensPageProps {
  onAbrirWhatsApp?: (url: string) => Promise<void> | void;
  onImprimirEtiqueta?: (resumo: OrdemAbertaResumo) => Promise<void> | void;
}

// Tela de Abertura de OS com Checklist de Acessórios e Triagem (CSU03, CSU04, RN01, RN02, RN05).
export function OrdensPage({ onAbrirWhatsApp = abrirLinkExterno, onImprimirEtiqueta }: OrdensPageProps = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [clienteId, setClienteId] = useState(() => searchParams.get("clienteId") ?? "");
  const [equipamentoId, setEquipamentoId] = useState(() => searchParams.get("equipamentoId") ?? "");
  const [servicoId, setServicoId] = useState("");
  const [duracaoCustomizada, setDuracaoCustomizada] = useState<string>("");
  const [previsaoDia, setPrevisaoDia] = useState("");
  const [defeitoRelatado, setDefeitoRelatado] = useState("");
  const [checklist, setChecklist] = useState<ChecklistEntradaInput>(CHECKLIST_INICIAL);
  const [checklistConfirmado, setChecklistConfirmado] = useState(false);
  const [ordemCriada, setOrdemCriada] = useState<OrdemAbertaResumo | null>(null);
  const [etiquetaAberta, setEtiquetaAberta] = useState(false);

  const clientesQuery = useClientesAberturaOs();
  const equipamentosQuery = useEquipamentosCliente(clienteId);
  const servicosQuery = useServicosAtivos();
  const { data: lotacao } = useLotacaoAberturaOs();
  const abrirOrdem = useAbrirOrdem();

  const clientes = clientesQuery.data ?? [];
  const equipamentos = equipamentosQuery.data ?? [];
  const servicos = servicosQuery.data ?? [];
  const carregandoClientes = clientesQuery.isLoading;
  const carregandoEquipamentos = equipamentosQuery.isLoading;
  const carregandoServicos = servicosQuery.isLoading;

  // Se o cliente tem exatamente uma máquina cadastrada e nenhuma foi escolhida, seleciona automaticamente.
  const equipamentoEfetivoId =
    equipamentoId || (equipamentos.length === 1 ? (equipamentos[0]?.id ?? "") : "");

  const servicoSelecionado = servicos.find((s) => s.id === servicoId) ?? null;
  const duracaoEfetiva = (() => {
    const parsed = Number.parseInt(duracaoCustomizada, 10);
    if (Number.isInteger(parsed) && parsed > 0) return parsed;
    return servicoSelecionado?.duracao_minutos ?? 0;
  })();

  const [duracaoDebounced, setDuracaoDebounced] = useState(duracaoEfetiva);
  useEffect(() => {
    const timer = setTimeout(() => setDuracaoDebounced(duracaoEfetiva), 250);
    return () => clearTimeout(timer);
  }, [duracaoEfetiva]);

  const { data: diaSugerido, isFetching: calculandoSugestao } = useSugestaoDiaBancada(duracaoDebounced);
  const previsaoEfetivaDia = previsaoDia || diaSugerido || "";

  function handleSelecionarCliente(novoClienteId: string) {
    setClienteId(novoClienteId);
    setEquipamentoId("");
  }

  function handleSelecionarServico(novoServicoId: string) {
    setServicoId(novoServicoId);
    const encontrado = servicos.find((s) => s.id === novoServicoId);
    setDuracaoCustomizada(encontrado ? String(encontrado.duracao_minutos) : "");
    setPrevisaoDia("");
  }

  function resetarFormulario() {
    setClienteId("");
    setEquipamentoId("");
    setServicoId("");
    setDuracaoCustomizada("");
    setPrevisaoDia("");
    setDefeitoRelatado("");
    setChecklist(CHECKLIST_INICIAL);
    setChecklistConfirmado(false);
    setOrdemCriada(null);
    setEtiquetaAberta(false);
    setSearchParams({}, { replace: true });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    try {
      const resultado = await abrirOrdem.mutateAsync({
        cliente_id: clienteId,
        equipamento_id: equipamentoEfetivoId,
        servico_id: servicoId,
        duracao_prevista_min: duracaoEfetiva > 0 ? duracaoEfetiva : undefined,
        previsao_entrega: previsaoEfetivaDia ? diaIsoParaTimestamp(previsaoEfetivaDia) : null,
        defeito_relatado: defeitoRelatado,
        checklist,
        checklistConfirmado,
      });
      setOrdemCriada(resultado);
      toast.success(`Ordem de serviço ${resultado.ordem.numero_os} aberta com sucesso!`);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível abrir a ordem de serviço.");
    }
  }

  if (ordemCriada) {
    const itensChecklist = extrairItensChecklistEntrada(ordemCriada.checklist);
    const numeroWa = normalizarWhatsAppBrasil(ordemCriada.cliente_whatsapp);
    const textoWa = montarMensagemAberturaOsWhatsApp({
      numeroOs: ordemCriada.ordem.numero_os,
      clienteNome: ordemCriada.cliente_nome,
      maquina: ordemCriada.maquina,
      servicoNome: ordemCriada.servico_nome,
      previsaoEntregaFormatada: formatarData(ordemCriada.ordem.previsao_entrega),
      acessoriosResumo: itensChecklist.map((item) =>
        item.detalhe ? `${item.rotulo}: ${item.detalhe}` : item.rotulo,
      ),
      portalUrl: import.meta.env.VITE_PORTAL_URL || undefined,
    });
    const urlWa = numeroWa ? montarLinkWaMe(numeroWa, textoWa) : null;

    return (
      <>
        <Card className={etiquetaAberta ? "mx-auto max-w-2xl print:hidden" : "mx-auto max-w-2xl"}>
          <CardHeader>
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              <span className="text-sm font-semibold">Ordem de serviço aberta no balcão</span>
            </div>
            <CardTitle className="text-2xl">{ordemCriada.ordem.numero_os}</CardTitle>
            <CardDescription>
              Triagem aplicada ({TIPO_TEMPO_LABEL[ordemCriada.ordem.classificacao_tempo]} ·{" "}
              {formatarMinutos(ordemCriada.ordem.duracao_prevista_min)}) e checklist de entrada gravado.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-paper p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="text-xs text-muted-foreground">Cliente</span>
                <p className="font-semibold text-ink">{ordemCriada.cliente_nome}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Máquina</span>
                <p className="font-semibold text-ink">
                  {ordemCriada.maquina}
                  {ordemCriada.numero_serie ? ` · Série ${ordemCriada.numero_serie}` : ""}
                </p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Serviço da triagem</span>
                <p className="font-medium text-ink">{ordemCriada.servico_nome}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground">Previsão de entrega</span>
                <p className="font-medium text-ink">
                  {formatarData(ordemCriada.ordem.previsao_entrega) ?? "A definir na bancada"}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-white p-4 text-sm">
              <p className="font-semibold text-navy">Acessórios conferidos na entrada (RN01)</p>
              {itensChecklist.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  Apenas a máquina (nenhum acessório adicional marcado).
                </p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {itensChecklist.map((item) => (
                    <li key={item.chave}>
                      <Badge variant="secondary">
                        {item.rotulo}
                        {item.detalhe ? ` (${item.detalhe})` : ""}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                onClick={() => {
                  if (onImprimirEtiqueta) {
                    void onImprimirEtiqueta(ordemCriada);
                  } else {
                    setEtiquetaAberta(true);
                  }
                }}
              >
                <Printer className="size-4" aria-hidden="true" />
                Imprimir etiqueta de balcão
              </Button>

              {urlWa && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    void onAbrirWhatsApp(urlWa);
                  }}
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  Enviar comprovante no WhatsApp
                </Button>
              )}

              <Link
                to="/bancada"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Ver na Bancada
              </Link>

              <Button type="button" variant="ghost" onClick={resetarFormulario}>
                Abrir nova OS
              </Button>
            </div>
          </CardContent>
        </Card>

        <EtiquetaBalcaoDialog resumo={ordemCriada} open={etiquetaAberta} onOpenChange={setEtiquetaAberta} />
      </>
    );
  }

  const erroCarregamento = clientesQuery.isError || equipamentosQuery.isError || servicosQuery.isError;

  return (
    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
      {erroCarregamento && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <span>
            Não foi possível carregar clientes, máquinas ou serviços. Verifique sua conexão e sessão.
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void clientesQuery.refetch();
              void equipamentosQuery.refetch();
              void servicosQuery.refetch();
            }}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Tentar novamente
          </Button>
        </div>
      )}
      {lotacao?.acima_do_limite && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">Oficina atingiu o limite físico (RN05)</p>
            <p className="mt-0.5 text-amber-900">
              Há <strong>{lotacao.maquinas_na_oficina}</strong> de <strong>{lotacao.limite_maquinas}</strong>{" "}
              máquinas simultâneas na oficina. Priorize entregas pendentes antes de aceitar serviços
              complexos. Este aviso não bloqueia a abertura.
            </p>
          </div>
        </div>
      )}

      {/* Passo 1: Cliente e Máquina */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wrench className="size-4 text-navy" aria-hidden="true" />
            1. Cliente e máquina
          </CardTitle>
          <CardDescription>
            Escolha o titular e o equipamento que está dando entrada no balcão.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="os-cliente">Cliente</Label>
              <Link
                to="/clientes"
                className="text-xs font-medium text-navy underline-offset-2 hover:underline"
              >
                + Cadastrar cliente
              </Link>
            </div>
            <select
              id="os-cliente"
              value={clienteId}
              onChange={(e) => handleSelecionarCliente(e.target.value)}
              required
              disabled={carregandoClientes}
              className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
            >
              <option value="">{carregandoClientes ? "Carregando clientes…" : "Selecione o cliente…"}</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({formatPhone(c.whatsapp || c.telefone)})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="os-maquina">Máquina do cliente</Label>
              <Link
                to="/maquinas"
                className="text-xs font-medium text-navy underline-offset-2 hover:underline"
              >
                + Cadastrar máquina
              </Link>
            </div>
            <select
              id="os-maquina"
              value={equipamentoEfetivoId}
              onChange={(e) => setEquipamentoId(e.target.value)}
              required
              disabled={!clienteId || carregandoEquipamentos}
              className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:bg-muted disabled:opacity-60"
            >
              <option value="">
                {!clienteId
                  ? "Selecione primeiro o cliente…"
                  : carregandoEquipamentos
                    ? "Buscando máquinas…"
                    : equipamentos.length === 0
                      ? "Nenhuma máquina cadastrada para este cliente"
                      : "Selecione a máquina…"}
              </option>
              {equipamentos.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.marca} {eq.modelo} ({TIPO_MAQUINA_LABEL[eq.tipo_maquina]})
                  {eq.numero_serie ? ` · Série ${eq.numero_serie}` : ""}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Passo 2: Triagem e Previsão */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarCheck2 className="size-4 text-navy" aria-hidden="true" />
            2. Triagem pelo catálogo e previsão (RF06 / RN02)
          </CardTitle>
          <CardDescription>
            O serviço escolhido define a modalidade (rápido ou complexo) e sugere o primeiro dia com espaço na
            bancada.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="os-servico">Serviço do catálogo (obrigatório)</Label>
              <select
                id="os-servico"
                value={servicoId}
                onChange={(e) => handleSelecionarServico(e.target.value)}
                required
                disabled={carregandoServicos}
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <option value="">
                  {carregandoServicos ? "Carregando serviços…" : "Selecione um serviço ativo…"}
                </option>
                {servicos.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome} — {TIPO_TEMPO_LABEL[s.classificacao_tempo]} ({formatarMinutos(s.duracao_minutos)}{" "}
                    · {formatarMoeda(s.preco_base)})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="os-duracao">Duração prevista (min)</Label>
              <Input
                id="os-duracao"
                type="number"
                min={10}
                step={5}
                value={duracaoCustomizada}
                onChange={(e) => setDuracaoCustomizada(e.target.value)}
                placeholder={servicoSelecionado ? String(servicoSelecionado.duracao_minutos) : "Ex.: 40"}
                disabled={!servicoSelecionado}
              />
            </div>
          </div>

          {servicoSelecionado && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-paper px-3.5 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{TIPO_TEMPO_LABEL[servicoSelecionado.classificacao_tempo]}</Badge>
                <span className="text-muted-foreground">
                  Preço base de referência:{" "}
                  <strong className="text-ink">{formatarMoeda(servicoSelecionado.preco_base)}</strong>
                </span>
              </div>
              <div className="text-muted-foreground">
                {calculandoSugestao
                  ? "Calculando primeiro dia livre na bancada…"
                  : diaSugerido
                    ? `Sugestão automática da agenda: ${formatarDiaIsoPtBr(diaSugerido)}`
                    : "Sem sugestão automática disponível."}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="os-previsao">Previsão de entrega na bancada</Label>
              <Input
                id="os-previsao"
                type="date"
                value={previsaoEfetivaDia}
                onChange={(e) => setPrevisaoDia(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="os-defeito">Defeito relatado pelo cliente</Label>
              <Textarea
                id="os-defeito"
                rows={3}
                value={defeitoRelatado}
                onChange={(e) => setDefeitoRelatado(e.target.value)}
                placeholder="Ex.: Linha embolando por baixo do tecido e pulando ponto em malha."
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Passo 3: Checklist de Acessórios (RN01) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="size-4 text-navy" aria-hidden="true" />
            3. Checklist obrigatório de acessórios na entrada (RF04 / RN01)
          </CardTitle>
          <CardDescription>
            Marque exatamente o que o cliente está deixando com a máquina. Estes mesmos itens serão conferidos
            na devolução.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["pedal_eletrico", "Pedal elétrico"],
                ["cabo_forca", "Cabo de força"],
                ["caixa_bobina", "Caixa de bobina"],
                ["calcador_instalado", "Calcador instalado"],
              ] as const
            ).map(([chave, rotulo]) => (
              <label
                key={chave}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-paper px-3 py-2.5 text-sm font-medium text-ink hover:bg-muted/60"
              >
                <input
                  type="checkbox"
                  checked={checklist[chave]}
                  onChange={(e) => setChecklist((c) => ({ ...c, [chave]: e.target.checked }))}
                  className="size-4 accent-navy"
                />
                <span>{rotulo}</span>
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chk-bobinas">Quantidade de bobinas</Label>
              <Input
                id="chk-bobinas"
                type="number"
                min={0}
                step={1}
                value={checklist.quantidade_bobinas}
                onChange={(e) =>
                  setChecklist((c) => ({
                    ...c,
                    quantidade_bobinas: Math.max(0, Number.parseInt(e.target.value || "0", 10) || 0),
                  }))
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chk-calcadores">Calcadores adicionais</Label>
              <Input
                id="chk-calcadores"
                value={checklist.calcadores_adicionais ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, calcadores_adicionais: e.target.value }))}
                placeholder="Ex.: Zíper invisível, bainha"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chk-bastidores">Bastidores de bordar</Label>
              <Input
                id="chk-bastidores"
                value={checklist.bastidores_bordar ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, bastidores_bordar: e.target.value }))}
                placeholder="Ex.: Bastidor 10x10 cm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="chk-outros">Outros itens</Label>
              <Input
                id="chk-outros"
                value={checklist.outros_itens ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, outros_itens: e.target.value }))}
                placeholder="Ex.: Capa plástica, manual"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-navy/25 bg-navy/5 p-3.5 text-sm text-navy">
            <input
              type="checkbox"
              checked={checklistConfirmado}
              onChange={(e) => setChecklistConfirmado(e.target.checked)}
              className="mt-0.5 size-4 accent-navy"
            />
            <span className="font-medium">
              Confirmo que conferi todos os acessórios recebidos com o cliente no balcão (obrigatório pela
              RN01).
            </span>
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={!checklistConfirmado || abrirOrdem.isPending}>
          {abrirOrdem.isPending ? "Abrindo OS..." : "Abrir Ordem de Serviço"}
        </Button>
      </div>
    </form>
  );
}
