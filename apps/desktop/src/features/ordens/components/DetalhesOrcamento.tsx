import type { ItemOrcamento } from "@/features/orcamento/orcamento.model";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2 } from "lucide-react";

export type ItemAdicional = ItemOrcamento & { id: string };

interface DetalhesOrcamentoProps {
  itens: ItemAdicional[];
  desconto: number;
  laudo: string;
  onItens: (itens: ItemAdicional[]) => void;
  onDesconto: (valor: number) => void;
  onLaudo: (valor: string) => void;
}

export function DetalhesOrcamento({
  itens,
  desconto,
  laudo,
  onItens,
  onDesconto,
  onLaudo,
}: DetalhesOrcamentoProps) {
  function alterarItem(id: string, patch: Partial<ItemOrcamento>) {
    onItens(itens.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  return (
    <details className="rounded-lg border border-border">
      <summary className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-navy focus-visible:outline-ring">
        Serviços adicionais, peças, desconto ou laudo
      </summary>
      <div className="space-y-3 border-t border-border p-3">
        {itens.map((item, index) => (
          <fieldset
            key={item.id}
            className="grid grid-cols-2 items-end gap-2 rounded-lg bg-paper p-3 sm:grid-cols-[6rem_minmax(0,1fr)_5rem_7rem_auto]"
          >
            <legend className="sr-only">Item adicional {index + 1}</legend>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Tipo
              <select
                value={item.tipo}
                onChange={(e) =>
                  alterarItem(item.id, { tipo: e.target.value === "peca" ? "peca" : "servico" })
                }
                className="h-9 rounded-lg border border-input bg-card px-2 text-sm"
              >
                <option value="peca">Peça</option>
                <option value="servico">Serviço</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Descrição
              <Input
                required
                maxLength={150}
                value={item.descricao}
                onChange={(e) => alterarItem(item.id, { descricao: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Quantidade
              <Input
                type="number"
                required
                min={1}
                step={1}
                value={item.quantidade || ""}
                onChange={(e) => alterarItem(item.id, { quantidade: Number(e.target.value) })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium">
              Unitário (R$)
              <Input
                type="number"
                required
                min={0}
                max={99999999.99}
                step="0.01"
                value={Number.isFinite(item.valor_unitario) ? item.valor_unitario : ""}
                onChange={(e) => alterarItem(item.id, { valor_unitario: e.target.valueAsNumber })}
              />
            </label>
            <Button
              variant="outline"
              type="button"
              size="icon"
              aria-label={`Remover item adicional ${index + 1}`}
              onClick={() => onItens(itens.filter((i) => i.id !== item.id))}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </fieldset>
        ))}
        <Button
          variant="outline"
          type="button"
          size="sm"
          onClick={() =>
            onItens([
              ...itens,
              { id: crypto.randomUUID(), tipo: "peca", descricao: "", quantidade: 1, valor_unitario: 0 },
            ])
          }
        >
          <Plus aria-hidden="true" /> Adicionar item
        </Button>
        <div className="grid gap-3 sm:grid-cols-[9rem_1fr]">
          <div className="grid content-start gap-1">
            <Label htmlFor="os-desconto">Desconto (R$)</Label>
            <Input
              id="os-desconto"
              type="number"
              min="0"
              max={99999999.99}
              step="0.01"
              value={desconto || ""}
              placeholder="0,00"
              onChange={(e) => onDesconto(Number(e.target.value))}
            />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="os-laudo">Laudo técnico (opcional)</Label>
            <Textarea id="os-laudo" rows={2} value={laudo} onChange={(e) => onLaudo(e.target.value)} />
          </div>
        </div>
      </div>
    </details>
  );
}
