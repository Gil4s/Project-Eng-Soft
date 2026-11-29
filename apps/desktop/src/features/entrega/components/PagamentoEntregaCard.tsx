import { useState } from "react";
import type { MetodoPagamento } from "@costuraos/shared";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Copy,
  CreditCard,
  QrCode,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  METODO_PAGAMENTO_LABEL,
  formatarDataHora,
  formatarMoeda,
  type CobrancaSandboxPendente,
  type MetodoPagamentoSandbox,
  type OrdemParaEntrega,
} from "../entrega.model";
import { QrCodeSandboxSvg } from "./QrCodeSandboxSvg";

const OPCOES_METODO: readonly {
  metodo: MetodoPagamento;
  titulo: string;
  subtitulo: string;
  icone: "dinheiro" | "pix" | "cartao";
}[] = [
  {
    metodo: "dinheiro",
    titulo: "Dinheiro",
    subtitulo: "Recebimento direto no balcão",
    icone: "dinheiro",
  },
  {
    metodo: "pix",
    titulo: "PIX (Sandbox)",
    subtitulo: "QR Code dinâmico Mercado Pago",
    icone: "pix",
  },
  {
    metodo: "cartao_credito",
    titulo: "Cartão de crédito",
    subtitulo: "Checkout Sandbox Mercado Pago",
    icone: "cartao",
  },
  {
    metodo: "cartao_debito",
    titulo: "Cartão de débito",
    subtitulo: "Checkout Sandbox Mercado Pago",
    icone: "cartao",
  },
];

export interface PagamentoEntregaCardProps {
  ordem: OrdemParaEntrega;
  cobrancaPendente: CobrancaSandboxPendente | null;
  iniciandoSandbox: boolean;
  confirmandoPagamento: boolean;
  erroPagamento: string | null;
  onIniciarSandbox: (metodo: MetodoPagamentoSandbox) => void;
  onConfirmarPagamento: (opcoes: {
    metodo: MetodoPagamento;
    idGatewaySandbox?: string | null;
    simularRecusa?: boolean;
  }) => void;
  onLimparCobranca: () => void;
}

// CSU09 / RF12 / RN08: escolha do método de pagamento (dinheiro, PIX ou cartão no Sandbox) e confirmação.
export function PagamentoEntregaCard({
  ordem,
  cobrancaPendente,
  iniciandoSandbox,
  confirmandoPagamento,
  erroPagamento,
  onIniciarSandbox,
  onConfirmarPagamento,
  onLimparCobranca,
}: PagamentoEntregaCardProps) {
  const [metodoSelecionado, setMetodoSelecionado] = useState<MetodoPagamento>("dinheiro");
  const devolucaoFormatada = formatarDataHora(ordem.checklist.conferido_devolucao_em);
  const cobrancaAtiva =
    cobrancaPendente && cobrancaPendente.ordemId === ordem.id && cobrancaPendente.metodo === metodoSelecionado
      ? cobrancaPendente
      : null;

  const ocupado = iniciandoSandbox || confirmandoPagamento;

  function selecionarMetodo(metodo: MetodoPagamento) {
    if (ocupado) return;
    setMetodoSelecionado(metodo);
    if (cobrancaPendente && cobrancaPendente.metodo !== metodo) {
      onLimparCobranca();
    }
  }

  async function handleCopiarPix(codigo: string) {
    try {
      await navigator.clipboard.writeText(codigo);
      toast.success("Código PIX Copia e Cola copiado.");
    } catch {
      toast.error("Não foi possível copiar o código PIX.");
    }
  }

  return (
    <Card className="border-green/70">
      <CardHeader className="border-b bg-green/10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-green-text">
            <CheckCircle2 className="size-5" aria-hidden="true" />
            Devolução conferida — Pagamento e Garantia
          </CardTitle>
          <Badge variant="outline" className="border-green/70 bg-white text-green-text">
            CSU09 · CSU10
          </Badge>
        </div>
        <CardDescription className="text-ink/80">
          Acessórios conferidos em {devolucaoFormatada ?? "agora"}. Escolha a forma de pagamento para quitar a{" "}
          <strong>{ordem.numero_os}</strong> e emitir o termo de garantia de 90 dias.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-paper p-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Total a receber
            </span>
            <span className="text-2xl font-bold text-navy">{formatarMoeda(ordem.valor_total)}</span>
          </div>
          <div className="flex flex-col text-right text-xs text-muted-foreground">
            <span>Serviços: {formatarMoeda(ordem.valor_servicos)}</span>
            <span>Peças: {formatarMoeda(ordem.valor_pecas)}</span>
            {ordem.valor_desconto > 0 && (
              <span className="font-medium text-green-text">
                Desconto: -{formatarMoeda(ordem.valor_desconto)}
              </span>
            )}
          </div>
        </div>

        <section aria-labelledby="metodo-pagamento-titulo" className="flex flex-col gap-2.5">
          <h3 id="metodo-pagamento-titulo" className="text-sm font-semibold text-navy">
            Forma de pagamento (RN08)
          </h3>

          <div
            role="radiogroup"
            aria-labelledby="metodo-pagamento-titulo"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {OPCOES_METODO.map((opcao) => {
              const ativo = metodoSelecionado === opcao.metodo;
              return (
                <button
                  key={opcao.metodo}
                  type="button"
                  role="radio"
                  aria-checked={ativo}
                  disabled={ocupado}
                  onClick={() => selecionarMetodo(opcao.metodo)}
                  className={cn(
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:cursor-not-allowed disabled:opacity-60",
                    ativo
                      ? "border-navy bg-navy/5 ring-1 ring-navy/25"
                      : "border-border bg-card hover:border-navy/35 hover:bg-muted/40",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                      ativo ? "bg-navy text-paper" : "bg-muted text-navy",
                    )}
                  >
                    {opcao.icone === "dinheiro" ? (
                      <Banknote className="size-4" />
                    ) : opcao.icone === "pix" ? (
                      <QrCode className="size-4" />
                    ) : (
                      <CreditCard className="size-4" />
                    )}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-semibold text-ink">{opcao.titulo}</span>
                    <span className="text-xs text-muted-foreground">{opcao.subtitulo}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {cobrancaAtiva && (
          <section
            aria-label="Cobrança pendente no Sandbox"
            className="flex flex-col gap-4 rounded-xl border border-navy/20 bg-navy/5 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-amber-300 bg-amber-100 text-amber-900">
                  Aguardando confirmação · Sandbox
                </Badge>
                <span className="text-xs font-medium text-muted-foreground">
                  ID: {cobrancaAtiva.idGatewaySandbox}
                </span>
              </div>
              <span className="text-sm font-bold text-navy">{formatarMoeda(cobrancaAtiva.valor)}</span>
            </div>

            {cobrancaAtiva.metodo === "pix" && cobrancaAtiva.codigoPixCopiaCola ? (
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <QrCodeSandboxSvg payload={cobrancaAtiva.codigoPixCopiaCola} numeroOs={ordem.numero_os} />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <p className="text-sm font-semibold text-navy">QR Code PIX dinâmico (Sandbox)</p>
                  <p className="text-xs leading-relaxed text-ink/80">
                    Apresente o QR Code ao cliente ou compartilhe o código Copia e Cola abaixo. Em ambiente
                    acadêmico/demonstração, simule a confirmação do webhook do Mercado Pago quando o cliente
                    concluir o pagamento.
                  </p>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-white p-2">
                    <code className="min-w-0 flex-1 truncate text-xs text-ink">
                      {cobrancaAtiva.codigoPixCopiaCola}
                    </code>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void handleCopiarPix(cobrancaAtiva.codigoPixCopiaCola!);
                      }}
                    >
                      <Copy className="size-3.5" aria-hidden="true" />
                      Copiar PIX
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-ink/80">
                Cobrança em <strong>{METODO_PAGAMENTO_LABEL[cobrancaAtiva.metodo]}</strong> iniciada no
                Sandbox do Mercado Pago. Simule a resposta do gateway abaixo para concluir a quitação da OS.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                disabled={ocupado}
                onClick={() =>
                  onConfirmarPagamento({
                    metodo: cobrancaAtiva.metodo,
                    idGatewaySandbox: cobrancaAtiva.idGatewaySandbox,
                  })
                }
                className="bg-green-text text-paper hover:bg-green-text/90"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                {confirmandoPagamento
                  ? "Confirmando liquidação…"
                  : cobrancaAtiva.metodo === "pix"
                    ? "Simular confirmação do PIX (Webhook)"
                    : "Simular aprovação no Sandbox"}
              </Button>

              <Button
                type="button"
                variant="destructive"
                disabled={ocupado}
                onClick={() =>
                  onConfirmarPagamento({
                    metodo: cobrancaAtiva.metodo,
                    idGatewaySandbox: cobrancaAtiva.idGatewaySandbox,
                    simularRecusa: true,
                  })
                }
              >
                <XCircle className="size-4" aria-hidden="true" />
                Simular recusa
              </Button>
            </div>
          </section>
        )}

        {erroPagamento && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{erroPagamento}</span>
          </div>
        )}
      </CardContent>

      {!cobrancaAtiva && (
        <CardFooter className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-green-text" aria-hidden="true" />
            Com a OS quitada, o Termo de Garantia de 90 dias (CDC) é gerado automaticamente.
          </p>

          {metodoSelecionado === "dinheiro" ? (
            <Button
              type="button"
              disabled={ocupado}
              onClick={() => onConfirmarPagamento({ metodo: "dinheiro" })}
              className="bg-navy text-paper hover:bg-navy/90"
            >
              <Banknote className="size-4" aria-hidden="true" />
              {confirmandoPagamento
                ? "Registrando pagamento…"
                : "Confirmar recebimento em dinheiro e emitir garantia"}
            </Button>
          ) : (
            <Button
              type="button"
              disabled={ocupado}
              onClick={() => onIniciarSandbox(metodoSelecionado)}
              className="bg-navy text-paper hover:bg-navy/90"
            >
              {metodoSelecionado === "pix" ? (
                <QrCode className="size-4" aria-hidden="true" />
              ) : (
                <CreditCard className="size-4" aria-hidden="true" />
              )}
              {iniciandoSandbox
                ? "Gerando cobrança Sandbox…"
                : metodoSelecionado === "pix"
                  ? "Gerar QR Code PIX (Sandbox)"
                  : "Iniciar pagamento no Sandbox"}
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
