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
import { Link } from "react-router";
import { toast } from "sonner";
import {
  montarLinkWaMe,
  montarMensagemAberturaOsWhatsApp,
  normalizarWhatsAppBrasil,
} from "@/application/whatsappMessage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { extrairItensChecklistEntrada, formatarData, formatarMoeda } from "@/features/entrega/entrega.model";
import { abrirLinkExterno } from "@/lib/abrirLinkExterno";
import { formatPhone } from "@/lib/format";
import { EtiquetaBalcaoDialog } from "./EtiquetaBalcaoDialog";
import type { ChecklistEntradaInput, OrdemAbertaResumo } from "../ordens.gateway";
import {
  useAbrirOrdem,
  useClientesAberturaOs,
  useEquipamentosCliente,
  useLotacaoAberturaOs,
  useServicosAtivos,
  useSugestaoDiaBancada,
} from "../useOrdens";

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

export interface AbrirServicoFormProps {
  clienteIdInicial?: string;
  equipamentoIdInicial?: string;
  previsaoDiaInicial?: string;
  emModal?: boolean;
  onSucesso?: (resumo: OrdemAbertaResumo) => void;
  onFechar?: () => void;
  onResetExtras?: () => void;
  onAbrirWhatsApp?: (url: string) => Promise<void> | void;
  onImprimirEtiqueta?: (resumo: OrdemAbertaResumo) => Promise<void> | void;
}

// Formulário de Abertura de Serviço com Checklist de Acessórios e Triagem (CSU03, CSU04, RN01, RN02, RN05).
export function AbrirServicoForm({
  clienteIdInicial = "",
  equipamentoIdInicial = "",
  previsaoDiaInicial = "",
  emModal = false,
  onSucesso,
  onFechar,
  onResetExtras,
  onAbrirWhatsApp = abrirLinkExterno,
  onImprimirEtiqueta,
}: AbrirServicoFormProps) {
  const [clienteId, setClienteId] = useState(clienteIdInicial);
  const [equipamentoId, setEquipamentoId] = useState(equipamentoIdInicial);
  const [servicoId, setServicoId] = useState("");
  const [duracaoCustomizada, setDuracaoCustomizada] = useState<string>("");
  const [previsaoDia, setPrevisaoDia] = useState(previsaoDiaInicial);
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
    if (!previsaoDiaInicial) {
      setPrevisaoDia("");
    }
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
    onResetExtras?.();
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
      onSucesso?.(resultado);
      toast.success(`Serviço ${resultado.ordem.numero_os} aberto com sucesso!`);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível abrir o serviço.");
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
        <div
          className={
            etiquetaAberta
              ? "flex flex-col gap-4 print:hidden"
              : "flex flex-col gap-4 rounded-xl border border-border bg-card p-5"
          }
        >
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="size-5" aria-hidden="true" />
              <span className="text-sm font-semibold">Serviço aberto no balcão</span>
            </div>
            <p className="font-mono text-2xl font-bold text-navy">{ordemCriada.ordem.numero_os}</p>
            <p className="text-xs text-muted-foreground">
              {TIPO_TEMPO_LABEL[ordemCriada.ordem.classificacao_tempo]} ·{" "}
              {formatarMinutos(ordemCriada.ordem.duracao_prevista_min)} · checklist registrado.
            </p>
          </div>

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
              <span className="text-xs text-muted-foreground">Serviço</span>
              <p className="font-medium text-ink">{ordemCriada.servico_nome}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Previsão de entrega</span>
              <p className="font-medium text-ink">
                {formatarData(ordemCriada.ordem.previsao_entrega) ?? "A definir na bancada"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-white p-3.5 text-sm">
            <p className="text-xs font-semibold text-navy">Acessórios conferidos na entrada</p>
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

          <div className="flex flex-wrap items-center gap-2 pt-1">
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

            <Button type="button" variant="outline" onClick={resetarFormulario}>
              Abrir outro serviço
            </Button>

            {emModal && onFechar ? (
              <Button type="button" variant="ghost" className="ml-auto" onClick={onFechar}>
                Concluir
              </Button>
            ) : (
              <Link
                to="/bancada"
                className="ml-auto inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Ver na Bancada
              </Link>
            )}
          </div>
        </div>

        <EtiquetaBalcaoDialog resumo={ordemCriada} open={etiquetaAberta} onOpenChange={setEtiquetaAberta} />
      </>
    );
  }

  const erroCarregamento = clientesQuery.isError || equipamentosQuery.isError || servicosQuery.isError;

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      {erroCarregamento && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <span>Não foi possível carregar clientes, máquinas ou serviços.</span>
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
          className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Oficina no limite físico:</strong> {lotacao.maquinas_na_oficina} de{" "}
            {lotacao.limite_maquinas} máquinas na bancada. Você ainda pode abrir este serviço normalmente.
          </p>
        </div>
      )}

      {/* Passo 1: Cliente e Máquina */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy">
          <Wrench className="size-4 text-navy" aria-hidden="true" />
          1. Cliente e máquina
        </h3>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="os-cliente">Cliente</Label>
              <Link
                to="/clientes"
                onClick={() => onFechar?.()}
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
                onClick={() => onFechar?.()}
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
        </div>
      </section>

      {/* Passo 2: Serviço e previsão */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy">
          <CalendarCheck2 className="size-4 text-navy" aria-hidden="true" />
          2. Serviço e previsão
        </h3>
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="os-servico">Serviço do catálogo</Label>
              <select
                id="os-servico"
                value={servicoId}
                onChange={(e) => handleSelecionarServico(e.target.value)}
                required
                disabled={carregandoServicos}
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <option value="">
                  {carregandoServicos ? "Carregando serviços…" : "Selecione um serviço…"}
                </option>
                {servicos.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome} — {formatarMinutos(s.duracao_minutos)} · {formatarMoeda(s.preco_base)}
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
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-paper px-3 py-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{TIPO_TEMPO_LABEL[servicoSelecionado.classificacao_tempo]}</Badge>
                <span className="text-muted-foreground">
                  Referência:{" "}
                  <strong className="text-ink">{formatarMoeda(servicoSelecionado.preco_base)}</strong>
                </span>
              </div>
              <span className="text-muted-foreground">
                {calculandoSugestao
                  ? "Calculando dia livre…"
                  : diaSugerido
                    ? `Sugestão da agenda: ${formatarDiaIsoPtBr(diaSugerido)}`
                    : "Sem sugestão disponível"}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="os-previsao">Previsão de entrega</Label>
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
                rows={2}
                value={defeitoRelatado}
                onChange={(e) => setDefeitoRelatado(e.target.value)}
                placeholder="Ex.: Linha embolando por baixo do tecido e pulando ponto."
                required
              />
            </div>
          </div>
        </div>
      </section>

      {/* Passo 3: Acessórios recebidos (RN01) */}
      <section className="rounded-xl border border-border bg-card p-4">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-navy">
          <ClipboardCheck className="size-4 text-navy" aria-hidden="true" />
          3. Acessórios recebidos na entrada
        </h3>
        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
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
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-paper px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-muted/60"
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

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="flex flex-col gap-1">
              <Label htmlFor="chk-bobinas" className="text-xs">
                Qtd. bobinas
              </Label>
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

            <div className="flex flex-col gap-1">
              <Label htmlFor="chk-calcadores" className="text-xs">
                Calcadores extras
              </Label>
              <Input
                id="chk-calcadores"
                value={checklist.calcadores_adicionais ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, calcadores_adicionais: e.target.value }))}
                placeholder="Ex.: Zíper, bainha"
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="chk-bastidores" className="text-xs">
                Bastidores de bordar
              </Label>
              <Input
                id="chk-bastidores"
                value={checklist.bastidores_bordar ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, bastidores_bordar: e.target.value }))}
                placeholder="Ex.: 10x10 cm"
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label htmlFor="chk-outros" className="text-xs">
                Outros itens
              </Label>
              <Input
                id="chk-outros"
                value={checklist.outros_itens ?? ""}
                onChange={(e) => setChecklist((c) => ({ ...c, outros_itens: e.target.value }))}
                placeholder="Ex.: Capa, manual"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-navy/25 bg-navy/5 p-3 text-xs text-navy">
            <input
              type="checkbox"
              checked={checklistConfirmado}
              onChange={(e) => setChecklistConfirmado(e.target.checked)}
              className="mt-0.5 size-4 accent-navy"
            />
            <span className="font-medium">
              Confirmo que conferi todos os acessórios recebidos com o cliente no balcão.
            </span>
          </label>
        </div>
      </section>

      <div className="flex items-center justify-end gap-2 pt-1">
        {emModal && onFechar && (
          <Button type="button" variant="outline" onClick={onFechar}>
            Cancelar
          </Button>
        )}
        <Button type="submit" size="lg" disabled={!checklistConfirmado || abrirOrdem.isPending}>
          {abrirOrdem.isPending ? "Abrindo serviço…" : "Abrir Serviço"}
        </Button>
      </div>
    </form>
  );
}
