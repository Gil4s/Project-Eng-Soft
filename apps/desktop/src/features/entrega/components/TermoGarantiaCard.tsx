import { useState } from "react";
import { ArrowLeft, CheckCircle2, Copy, MessageCircle, Printer, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCpfCnpj } from "@/lib/format";
import { abrirUrlExternaEntrega } from "../entrega.externo";
import {
  METODO_PAGAMENTO_LABEL,
  formatarData,
  formatarDataHora,
  formatarMoeda,
  montarLinkWhatsAppGarantia,
  montarTextoTermoGarantia,
  type TermoGarantia,
} from "../entrega.model";

export interface TermoGarantiaCardProps {
  termo: TermoGarantia;
  onVoltarFila: () => void;
  onAbrirWhatsApp?: (url: string) => Promise<void> | void;
  onImprimir?: () => void;
}

// CSU10 / RF13 / RN06: comprovante de entrega + Termo de Garantia Legal de 90 dias (CDC).
export function TermoGarantiaCard({
  termo,
  onVoltarFila,
  onAbrirWhatsApp = abrirUrlExternaEntrega,
  onImprimir = () => window.print(),
}: TermoGarantiaCardProps) {
  const [whatsAppEnviado, setWhatsAppEnviado] = useState(false);

  const mensagemWhatsApp = montarLinkWhatsAppGarantia(termo);
  const textoTermo = montarTextoTermoGarantia(termo);
  const retiradaFormatada = formatarDataHora(termo.dataRetirada) ?? termo.dataRetirada;
  const validadeFormatada = formatarData(termo.dataValidadeGarantia) ?? termo.dataValidadeGarantia;

  function handleEnviarWhatsApp() {
    if (!mensagemWhatsApp) return;
    void Promise.resolve(onAbrirWhatsApp(mensagemWhatsApp.url))
      .then(() => {
        setWhatsAppEnviado(true);
        toast.success("WhatsApp aberto com o termo de garantia.");
      })
      .catch(() => {
        toast.error("Não foi possível abrir o WhatsApp.");
      });
  }

  async function handleCopiarTexto() {
    try {
      await navigator.clipboard.writeText(textoTermo);
      toast.success("Texto do termo de garantia copiado.");
    } catch {
      toast.error("Não foi possível copiar o texto do termo.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="status"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 print:hidden"
      >
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            <strong>{termo.numeroOs}</strong> quitada via{" "}
            <strong>{METODO_PAGAMENTO_LABEL[termo.pagamento.metodo]}</strong> e encerrada como{" "}
            <strong>Entregue</strong>. Termo de garantia emitido!
          </span>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={onVoltarFila}>
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Voltar para a fila
        </Button>
      </div>

      <Card className="print:border-0 print:shadow-none">
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                CosturaOS · Comprovante de Entrega e Termo de Garantia Legal
              </span>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="size-5 text-green-text" aria-hidden="true" />
                {termo.codigoTermo} · {termo.numeroOs}
              </CardTitle>
              <CardDescription>
                Garantia obrigatória de {termo.diasGarantia} dias a contar da data de retirada (art. 26, II do
                CDC).
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-green/70 bg-green/20 font-semibold text-green-text">
                Garantia até {validadeFormatada}
              </Badge>
              <StatusOSBadge status="entregue" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="text-xs font-medium text-muted-foreground">Cliente</dt>
              <dd className="mt-1 font-semibold text-ink">{termo.clienteNome}</dd>
              {termo.clienteCpfCnpj && (
                <dd className="text-xs text-muted-foreground">
                  CPF/CNPJ: {formatCpfCnpj(termo.clienteCpfCnpj)}
                </dd>
              )}
            </div>

            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="text-xs font-medium text-muted-foreground">Equipamento</dt>
              <dd className="mt-1 font-semibold text-ink">{termo.maquina}</dd>
              {termo.numeroSerie && (
                <dd className="text-xs text-muted-foreground">Série: {termo.numeroSerie}</dd>
              )}
            </div>

            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="text-xs font-medium text-muted-foreground">Pagamento quitado</dt>
              <dd className="mt-1 font-semibold text-ink">{formatarMoeda(termo.pagamento.valor)}</dd>
              <dd className="text-xs text-muted-foreground">
                {METODO_PAGAMENTO_LABEL[termo.pagamento.metodo]}
                {termo.pagamento.id_gateway_sandbox ? ` · ${termo.pagamento.id_gateway_sandbox}` : ""}
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-paper p-3">
              <dt className="text-xs font-medium text-muted-foreground">Vigência da garantia</dt>
              <dd className="mt-1 font-semibold text-green-text">Até {validadeFormatada}</dd>
              <dd className="text-xs text-muted-foreground">Retirada: {retiradaFormatada}</dd>
            </div>
          </dl>

          <section aria-labelledby="itens-garantia-titulo" className="flex flex-col gap-2">
            <h3 id="itens-garantia-titulo" className="text-sm font-semibold text-navy">
              Serviços e peças cobertos pela garantia
            </h3>

            {termo.itensCobertos.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tipo</TableHead>
                      <TableHead>Descrição</TableHead>
                      <TableHead className="text-right">Qtd.</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {termo.itensCobertos.map((item, indice) => (
                      <TableRow key={`${item.tipo}-${item.descricao}-${indice}`}>
                        <TableCell className="font-medium">
                          {item.tipo === "servico" ? "Serviço" : "Peça"}
                        </TableCell>
                        <TableCell className="whitespace-normal">{item.descricao}</TableCell>
                        <TableCell className="text-right">{item.quantidade}</TableCell>
                        <TableCell className="text-right font-medium">
                          {formatarMoeda(item.subtotal)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Mão de obra e peças discriminadas no laudo técnico abaixo.
              </p>
            )}
          </section>

          {termo.laudoTecnico && (
            <section
              aria-labelledby="laudo-garantia-titulo"
              className="rounded-lg border border-border bg-muted/40 p-3.5"
            >
              <h3 id="laudo-garantia-titulo" className="text-xs font-semibold text-navy">
                Laudo técnico executado
              </h3>
              <p className="mt-1 text-sm text-ink">{termo.laudoTecnico}</p>
            </section>
          )}

          <section className="rounded-xl border border-navy/20 bg-navy/5 p-4 text-xs leading-relaxed text-ink">
            <p className="font-semibold text-navy">Cláusula de Garantia Legal (RN06)</p>
            <p className="mt-1">{termo.baseLegal}</p>
          </section>

          <div className="hidden grid-cols-2 gap-10 pt-8 text-center text-xs text-ink print:grid">
            <div className="border-t border-ink/50 pt-2">Assinatura do Cliente ({termo.clienteNome})</div>
            <div className="border-t border-ink/50 pt-2">Responsável Técnico · CosturaOS</div>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={onImprimir} className="bg-navy text-paper hover:bg-navy/90">
              <Printer className="size-4" aria-hidden="true" />
              Imprimir termo
            </Button>

            {mensagemWhatsApp ? (
              <Button
                type="button"
                onClick={handleEnviarWhatsApp}
                className="bg-green-text text-paper hover:bg-green-text/90"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                {whatsAppEnviado ? "Abrir WhatsApp novamente" : "Enviar pelo WhatsApp"}
              </Button>
            ) : (
              <span className="text-xs font-medium text-amber-800">
                Cliente sem WhatsApp válido para envio direto.
              </span>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void handleCopiarTexto();
              }}
            >
              <Copy className="size-4" aria-hidden="true" />
              Copiar texto
            </Button>
          </div>

          <Button type="button" variant="ghost" onClick={onVoltarFila}>
            Concluir e voltar à fila
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
