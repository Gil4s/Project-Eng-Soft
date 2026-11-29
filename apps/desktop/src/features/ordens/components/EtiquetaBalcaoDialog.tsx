import { useEffect, useMemo, useState } from "react";
import { Copy, FileDown, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { extrairItensChecklistEntrada, formatarData } from "@/features/entrega/entrega.model";
import {
  formatarEtiquetaLocal,
  gerarEtiquetaTermica,
  salvarEtiquetaParaImpressao,
  type DadosEtiquetaOs,
} from "@/infrastructure/etiqueta";
import type { OrdemAbertaResumo } from "../ordens.gateway";

interface EtiquetaBalcaoDialogProps {
  resumo: OrdemAbertaResumo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EtiquetaBalcaoDialog({ resumo, open, onOpenChange }: EtiquetaBalcaoDialogProps) {
  const [largura, setLargura] = useState<32 | 48>(32);
  const [texto, setTexto] = useState("");
  const [exportando, setExportando] = useState(false);

  const dadosEtiqueta: DadosEtiquetaOs | null = useMemo(() => {
    if (!resumo) return null;
    return {
      numero_os: resumo.ordem.numero_os,
      cliente_nome: resumo.cliente_nome,
      maquina: resumo.maquina,
      numero_serie: resumo.numero_serie,
      servico_nome: resumo.servico_nome,
      previsao_entrega: formatarData(resumo.ordem.previsao_entrega),
      acessorios: extrairItensChecklistEntrada(resumo.checklist).map((item) =>
        item.detalhe ? `${item.rotulo}: ${item.detalhe}` : item.rotulo,
      ),
      largura_colunas: largura,
    };
  }, [resumo, largura]);

  useEffect(() => {
    if (!open || !dadosEtiqueta) return;
    let ativo = true;

    void gerarEtiquetaTermica(dadosEtiqueta)
      .then((conteudo) => {
        if (ativo) setTexto(conteudo);
      })
      .catch(() => {
        if (ativo) setTexto(formatarEtiquetaLocal(dadosEtiqueta));
      });

    return () => {
      ativo = false;
    };
  }, [open, dadosEtiqueta]);

  async function handleCopiar() {
    if (!texto) return;
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Etiqueta copiada para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar o texto da etiqueta.");
    }
  }

  async function handleExportarArquivo() {
    if (!dadosEtiqueta) return;
    setExportando(true);
    try {
      const caminho = await salvarEtiquetaParaImpressao(dadosEtiqueta);
      toast.success(
        caminho ? `Arquivo térmico salvo em: ${caminho}` : "Arquivo .txt da etiqueta baixado para impressão.",
      );
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível exportar a etiqueta.");
    } finally {
      setExportando(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg print:static print:max-w-none print:translate-none print:border-none print:shadow-none">
        <DialogHeader className="print:hidden">
          <DialogTitle>Etiqueta de identificação de balcão</DialogTitle>
          <DialogDescription>
            Formato térmico em texto puro para impressora de 58 mm ou 80 mm, ou impressão direta pelo sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2 print:hidden">
          <Button
            type="button"
            size="sm"
            variant={largura === 32 ? "default" : "outline"}
            onClick={() => setLargura(32)}
          >
            58 mm (32 col)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={largura === 48 ? "default" : "outline"}
            onClick={() => setLargura(48)}
          >
            80 mm (48 col)
          </Button>
        </div>

        <pre
          aria-label="Pré-visualização da etiqueta térmica"
          className="overflow-x-auto rounded-lg border border-dashed border-navy/30 bg-paper p-4 font-mono text-xs leading-relaxed text-ink print:border-none print:bg-white print:p-0 print:text-[11px]"
        >
          {texto}
        </pre>

        <DialogFooter className="print:hidden">
          <Button type="button" variant="outline" size="sm" onClick={() => void handleCopiar()}>
            <Copy className="size-3.5" aria-hidden="true" />
            Copiar
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={exportando}
            onClick={() => void handleExportarArquivo()}
          >
            <FileDown className="size-3.5" aria-hidden="true" />
            {exportando ? "Gerando..." : "Salvar .txt térmico"}
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="size-3.5" aria-hidden="true" />
            Imprimir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
