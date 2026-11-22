import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  extrairItensChecklistEntrada,
  formatarDataHora,
  formatarMoeda,
  todosItensConferidos,
  type OrdemParaEntrega,
} from "../entrega.model";

export interface ChecklistDevolucaoCardProps {
  ordem: OrdemParaEntrega;
  enviando: boolean;
  erroEnvio: string | null;
  onConfirmarDevolucao: (itensConferidos: readonly string[]) => void;
}

// Conferência mútua dos acessórios registrados na entrada (RF04, RN01, CSU11).
export function ChecklistDevolucaoCard({
  ordem,
  enviando,
  erroEnvio,
  onConfirmarDevolucao,
}: ChecklistDevolucaoCardProps) {
  const itensEntrada = extrairItensChecklistEntrada(ordem.checklist);
  const jaConferida = Boolean(ordem.checklist.conferido_devolucao_em);

  const [conferidos, setConferidos] = useState<Set<string>>(() =>
    jaConferida ? new Set(itensEntrada.map((item) => item.chave)) : new Set(),
  );

  const todosMarcados = todosItensConferidos(itensEntrada, conferidos);
  const entradaFormatada = formatarDataHora(ordem.checklist.conferido_entrada_em);
  const devolucaoFormatada = formatarDataHora(ordem.checklist.conferido_devolucao_em);

  function alternarItem(chave: string) {
    if (jaConferida || enviando) return;
    setConferidos((anterior) => {
      const proximo = new Set(anterior);
      if (proximo.has(chave)) {
        proximo.delete(chave);
      } else {
        proximo.add(chave);
      }
      return proximo;
    });
  }

  function alternarTodos() {
    if (jaConferida || enviando) return;
    if (todosMarcados) {
      setConferidos(new Set());
    } else {
      setConferidos(new Set(itensEntrada.map((item) => item.chave)));
    }
  }

  function handleConfirmar() {
    if (!todosMarcados || enviando || jaConferida) return;
    onConfirmarDevolucao(Array.from(conferidos));
  }

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Conferência de devolução · CSU11
              </span>
              <CardTitle className="text-lg">{ordem.numero_os}</CardTitle>
            </div>
            <StatusOSBadge status={ordem.status} />
          </div>
          <CardDescription>
            Reexiba e confira cada acessório registrado na entrada junto com o cliente (RN01).
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <User className="size-3.5 text-navy" aria-hidden="true" />
                Cliente
              </dt>
              <dd className="mt-1 font-semibold text-ink">{ordem.cliente_nome}</dd>
              {ordem.cliente_whatsapp && (
                <dd className="text-xs text-muted-foreground">{ordem.cliente_whatsapp}</dd>
              )}
            </div>

            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Wrench className="size-3.5 text-navy" aria-hidden="true" />
                Máquina
              </dt>
              <dd className="mt-1 font-semibold text-ink">{ordem.maquina}</dd>
              {ordem.numero_serie && (
                <dd className="text-xs text-muted-foreground">Série: {ordem.numero_serie}</dd>
              )}
            </div>

            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CalendarClock className="size-3.5 text-navy" aria-hidden="true" />
                Entrada conferida em
              </dt>
              <dd className="mt-1 font-semibold text-ink">{entradaFormatada ?? "Não informada"}</dd>
              <dd className="text-xs text-muted-foreground">
                {ordem.status === "pronta"
                  ? `Orçamento aprovado: ${formatarMoeda(ordem.valor_total)}`
                  : "Orçamento recusado (sem cobrança)"}
              </dd>
            </div>
          </dl>

          {ordem.laudo_tecnico && (
            <div className="rounded-lg border border-border bg-muted/40 p-3.5">
              <p className="text-xs font-semibold text-navy">Laudo técnico</p>
              <p className="mt-1 text-sm text-ink">{ordem.laudo_tecnico}</p>
            </div>
          )}

          <section aria-labelledby="checklist-devolucao-titulo" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="size-4 text-navy" aria-hidden="true" />
                <h3 id="checklist-devolucao-titulo" className="font-semibold text-navy">
                  Acessórios registrados na entrada
                </h3>
                <Badge
                  variant="outline"
                  className={cn(todosMarcados && "border-green/70 bg-green/20 text-green-text")}
                >
                  {conferidos.size} de {itensEntrada.length} conferidos
                </Badge>
              </div>

              {!jaConferida && itensEntrada.length > 0 && (
                <Button type="button" variant="outline" size="sm" onClick={alternarTodos} disabled={enviando}>
                  <CheckCheck className="size-3.5" aria-hidden="true" />
                  {todosMarcados ? "Desmarcar todos" : "Marcar todos"}
                </Button>
              )}
            </div>

            {itensEntrada.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border bg-muted/40 p-4 text-sm text-muted-foreground">
                Nenhum acessório adicional foi registrado na entrada. Confirme apenas a devolução da máquina
                com o cliente.
              </p>
            ) : (
              <ul className="flex flex-col gap-2" aria-label="Checklist de devolução de acessórios">
                {itensEntrada.map((item) => {
                  const marcado = conferidos.has(item.chave);
                  const idCheckbox = `devolucao-${ordem.id}-${item.chave}`;

                  return (
                    <li key={item.chave}>
                      <label
                        htmlFor={idCheckbox}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 transition-colors",
                          jaConferida ? "cursor-default" : "cursor-pointer",
                          marcado
                            ? "border-green/70 bg-green/15"
                            : "border-border bg-card hover:border-navy/35 hover:bg-muted/30",
                        )}
                      >
                        <input
                          id={idCheckbox}
                          type="checkbox"
                          checked={marcado}
                          disabled={jaConferida || enviando}
                          onChange={() => alternarItem(item.chave)}
                          className="mt-0.5 size-4 shrink-0 rounded border-input accent-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                        />
                        <div className="flex flex-col gap-0.5">
                          <span
                            className={cn("text-sm font-medium", marcado ? "text-green-text" : "text-ink")}
                          >
                            {item.rotulo}
                          </span>
                          {item.detalhe && (
                            <span className="text-xs text-muted-foreground">{item.detalhe}</span>
                          )}
                        </div>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {!jaConferida && (
            <div
              className={cn(
                "flex items-start gap-2.5 rounded-xl border p-3.5 text-sm",
                ordem.status === "pronta"
                  ? "border-navy/20 bg-navy/5 text-navy"
                  : "border-amber-300 bg-amber-50 text-amber-950",
              )}
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {ordem.status === "pronta" ? (
                <p>
                  OS reparada: após confirmar a devolução dos acessórios, a OS seguirá para o{" "}
                  <strong>pagamento e emissão do termo de garantia de 90 dias</strong> (CSU09, CSU10).
                </p>
              ) : (
                <p>
                  OS com orçamento recusado: ao confirmar a devolução dos acessórios, a OS passa{" "}
                  <strong>direto para Entregue, sem cobrança e sem termo de garantia</strong> (RN06).
                </p>
              )}
            </div>
          )}

          {erroEnvio && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              {erroEnvio}
            </div>
          )}
        </CardContent>

        {!jaConferida && (
          <CardFooter className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {todosMarcados
                ? "Todos os acessórios foram conferidos. Pronto para prosseguir."
                : "Marque todos os acessórios acima para liberar a confirmação (RN01)."}
            </p>
            <Button
              type="button"
              disabled={!todosMarcados || enviando}
              onClick={handleConfirmar}
              className={cn(ordem.status === "pronta" && "bg-navy text-paper hover:bg-navy/90")}
            >
              {enviando
                ? "Registrando conferência…"
                : ordem.status === "pronta"
                  ? "Confirmar devolução e seguir para pagamento"
                  : "Confirmar devolução e encerrar OS (Entregue)"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </CardFooter>
        )}
      </Card>

      {jaConferida && ordem.status === "pronta" && (
        <Card className="border-green/70 bg-green/10">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-green-text">
                <CheckCircle2 className="size-5" aria-hidden="true" />
                Devolução conferida — próxima etapa: Pagamento e Garantia
              </CardTitle>
              <Badge variant="outline" className="border-green/70 bg-white text-green-text">
                CSU09 · CSU10
              </Badge>
            </div>
            <CardDescription className="text-ink/80">
              Conferência mútua registrada em {devolucaoFormatada ?? "agora"}. A OS permanece em{" "}
              <strong>Pronta</strong> até a liquidação financeira.
            </CardDescription>
          </CardHeader>

          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden="true" />
              <div className="flex flex-col gap-0.5 text-sm">
                <span className="font-semibold text-navy">Valor a receber</span>
                <span className="text-base font-bold text-ink">{formatarMoeda(ordem.valor_total)}</span>
                <span className="text-xs text-muted-foreground">
                  Serviços: {formatarMoeda(ordem.valor_servicos)} · Peças: {formatarMoeda(ordem.valor_pecas)}
                  {ordem.valor_desconto > 0 ? ` · Desconto: -${formatarMoeda(ordem.valor_desconto)}` : ""}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-text" aria-hidden="true" />
              <div className="flex flex-col gap-0.5 text-sm">
                <span className="font-semibold text-navy">Garantia legal (RN06)</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  Após o pagamento (Dinheiro, PIX ou Cartão Sandbox), o termo de garantia de 90 dias será
                  emitido e a OS passará para Entregue (Card #53).
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
