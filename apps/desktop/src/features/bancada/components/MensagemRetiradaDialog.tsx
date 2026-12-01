import { useState } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import type { OrdemNaBancada } from "../bancada.model";

export function MensagemRetiradaDialog({
  ordem,
  data,
  onFechar,
}: {
  ordem: OrdemNaBancada;
  data: string;
  onFechar: () => void;
}) {
  const [feedback, setFeedback] = useState("");
  const dia = new Date(data).toLocaleDateString("pt-BR", { timeZone: "America/Fortaleza" });
  const servico = ordem.servico_nome ? ` (${ordem.servico_nome})` : "";
  const mensagem = `Olá, ${ordem.cliente_nome}! Concluímos seu serviço${servico} no dia ${dia}. Seu pedido está pronto para retirada. Até logo!`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(mensagem);
      setFeedback("Mensagem copiada.");
    } catch {
      setFeedback("Falha ao copiar automaticamente. Selecione o texto para copiar.");
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onFechar();
      }}
    >
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Avisar cliente da retirada</DialogTitle>
          <DialogDescription>Copie a mensagem para enviar ao cliente.</DialogDescription>
        </DialogHeader>
        <Textarea aria-label="Mensagem para o cliente" rows={5} readOnly value={mensagem} />
        <p role="status" className="text-sm text-muted-foreground">
          {feedback}
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onFechar}>
            Fechar
          </Button>
          <Button onClick={() => void copiar()}>
            <Copy className="size-4" aria-hidden="true" /> Copiar mensagem
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
