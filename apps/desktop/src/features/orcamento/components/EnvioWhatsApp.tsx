import { Copy, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { MensagemWhatsApp } from "../orcamento.model";

interface EnvioWhatsAppProps {
  // undefined: carregando; null: cliente sem WhatsApp válido (CSU07, PRE-3).
  mensagem: MensagemWhatsApp | null | undefined;
  erroAoCarregar: string | null;
  bloqueado: boolean;
  enviado: boolean;
  onEnviar: (mensagem: MensagemWhatsApp) => void;
}

// CSU07: mostra a mensagem que vai sair e abre o WhatsApp com ela. O atendente confere e envia
// no próprio WhatsApp; o sistema não envia nada sozinho.
export function EnvioWhatsApp({
  mensagem,
  erroAoCarregar,
  bloqueado,
  enviado,
  onEnviar,
}: EnvioWhatsAppProps) {
  async function handleCopiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Mensagem copiada para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar a mensagem.");
    }
  }

  return (
    <section
      aria-labelledby="whatsapp-titulo"
      className="flex flex-col gap-3 rounded-xl border border-border bg-paper p-4"
    >
      <h2 id="whatsapp-titulo" className="text-sm font-semibold text-navy">
        Enviar ao cliente
      </h2>

      {erroAoCarregar ? (
        <p role="alert" className="text-sm text-red-800">
          Não foi possível montar a mensagem. {erroAoCarregar}
        </p>
      ) : mensagem === undefined ? (
        <p className="text-sm text-muted-foreground" role="status">
          Montando a mensagem…
        </p>
      ) : mensagem === null ? (
        <p className="text-sm text-amber-800">
          O cliente não tem um número de WhatsApp válido no cadastro. Corrija na tela de Clientes ou avise
          pelo balcão.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-1.5">
            <p id="whatsapp-previa-rotulo" className="text-xs font-medium text-muted-foreground">
              Mensagem que vai abrir no WhatsApp:
            </p>
            <pre
              aria-labelledby="whatsapp-previa-rotulo"
              className="max-h-64 overflow-y-auto rounded-lg border border-border bg-card p-3 font-sans text-sm whitespace-pre-wrap text-ink"
            >
              {mensagem.texto}
            </pre>
          </div>

          {bloqueado && (
            <p className="text-xs font-medium text-amber-800">
              Salve as alterações para enviar o orçamento atualizado.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              disabled={bloqueado}
              onClick={() => onEnviar(mensagem)}
              className="bg-green-text text-paper hover:bg-green-text/90"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {enviado ? "Abrir o WhatsApp de novo" : "Enviar pelo WhatsApp"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={bloqueado}
              onClick={() => void handleCopiar(mensagem.texto)}
            >
              <Copy className="size-3.5" aria-hidden="true" />
              Copiar texto
            </Button>
            {enviado && (
              <p className="text-xs font-medium text-green-text" role="status">
                WhatsApp aberto. Confira a mensagem e envie por lá.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
