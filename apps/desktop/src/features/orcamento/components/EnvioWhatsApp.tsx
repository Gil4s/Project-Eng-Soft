import { MessageCircle } from "lucide-react";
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
  return (
    <section
      aria-labelledby="whatsapp-titulo"
      className="flex flex-col gap-3 rounded-md border border-ink/10 p-4"
    >
      <h2 id="whatsapp-titulo" className="font-semibold text-navy">
        Enviar ao cliente
      </h2>

      {erroAoCarregar ? (
        <p role="alert" className="text-sm text-red-800">
          Não foi possível montar a mensagem. {erroAoCarregar}
        </p>
      ) : mensagem === undefined ? (
        <p className="text-sm text-ink/70" role="status">
          Montando a mensagem…
        </p>
      ) : mensagem === null ? (
        <p className="text-sm text-amber-800">
          O cliente não tem um número de WhatsApp válido no cadastro. Corrija na tela de Clientes ou avise
          pelo balcão.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <p id="whatsapp-previa-rotulo" className="text-sm text-ink/70">
              Mensagem que vai abrir no WhatsApp:
            </p>
            <pre
              aria-labelledby="whatsapp-previa-rotulo"
              className="max-h-64 overflow-y-auto whitespace-pre-wrap rounded bg-paper p-3 font-sans text-sm"
            >
              {mensagem.texto}
            </pre>
          </div>

          {bloqueado && (
            <p className="text-sm text-amber-800">Salve as alterações para enviar o orçamento atualizado.</p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={bloqueado}
              onClick={() => onEnviar(mensagem)}
              className="flex items-center gap-2 rounded bg-green-text px-3 py-1.5 text-white hover:bg-green-text/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-text disabled:opacity-50"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              {enviado ? "Abrir o WhatsApp de novo" : "Enviar pelo WhatsApp"}
            </button>
            {enviado && (
              <p className="text-sm text-green-text" role="status">
                WhatsApp aberto. Confira a mensagem e envie por lá.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
