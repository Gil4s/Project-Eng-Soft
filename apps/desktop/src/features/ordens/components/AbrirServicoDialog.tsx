import { ClipboardPlus } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { OrdemAbertaResumo } from "../ordens.gateway";
import { AbrirServicoForm } from "./AbrirServicoForm";

export interface AbrirServicoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clienteIdInicial?: string;
  equipamentoIdInicial?: string;
  previsaoDiaInicial?: string;
  onSucesso?: (resumo: OrdemAbertaResumo) => void;
}

/**
 * Janela modal sobreposta para abertura de novo serviço no balcão.
 * Pode ser aberta a partir da Bancada, Agenda, Clientes ou Máquinas com contexto pré-preenchido.
 */
export function AbrirServicoDialog({
  open,
  onOpenChange,
  clienteIdInicial,
  equipamentoIdInicial,
  previsaoDiaInicial,
  onSucesso,
}: AbrirServicoDialogProps) {
  const formKey = `${open ? "open" : "closed"}-${clienteIdInicial ?? ""}-${equipamentoIdInicial ?? ""}-${previsaoDiaInicial ?? ""}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 border-b border-border bg-paper px-6 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg text-navy">
            <ClipboardPlus className="size-5 text-green-text" aria-hidden="true" />
            Abrir Serviço
          </DialogTitle>
          <DialogDescription>
            Informe cliente, máquina, serviço previsto e os acessórios entregues no balcão.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
          {open && (
            <AbrirServicoForm
              key={formKey}
              emModal
              clienteIdInicial={clienteIdInicial}
              equipamentoIdInicial={equipamentoIdInicial}
              previsaoDiaInicial={previsaoDiaInicial}
              onSucesso={onSucesso}
              onFechar={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
