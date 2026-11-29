import { zodResolver } from "@hookform/resolvers/zod";
import { TIPO_ITEM, type TipoItem } from "@costuraos/shared";
import { Plus, Trash2 } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { useFieldArray, useForm, useWatch, type FieldError } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useOrcamentoGateway } from "../orcamento.context";
import {
  formatarReais,
  type DecisaoCliente as Decisao,
  type Orcamento,
  type OrdemParaOrcamento,
} from "../orcamento.model";
import { criarSchemaOrcamento, type OrcamentoFormValues } from "../orcamento.schema";
import { DecisaoCliente } from "./DecisaoCliente";
import { ResumoTotais } from "./ResumoTotais";

const ROTULO_TIPO: Record<TipoItem, string> = { servico: "Serviço", peca: "Peça" };

interface OrcamentoFormProps {
  ordem: OrdemParaOrcamento;
  orcamento: Orcamento;
  salvando: boolean;
  registrandoDecisao: boolean;
  onSalvar: (valores: OrcamentoFormValues) => void;
  onDecidir: (decisao: Decisao) => void;
  // Seção de envio ao cliente (CSU07), que precisa saber se há alteração não salva.
  renderEnvio?: (temAlteracaoNaoSalva: boolean) => ReactNode;
}

const campo =
  "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-[invalid=true]:border-destructive";

export function OrcamentoForm({
  ordem,
  orcamento,
  salvando,
  registrandoDecisao,
  onSalvar,
  onDecidir,
  renderEnvio,
}: OrcamentoFormProps) {
  const gateway = useOrcamentoGateway();
  const schema = useMemo(() => criarSchemaOrcamento(gateway.calcularTotais), [gateway]);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<OrcamentoFormValues>({
    resolver: zodResolver(schema),
    defaultValues: orcamento,
    mode: "onTouched",
  });
  const { fields, append, remove } = useFieldArray({ control, name: "itens" });

  const itens = useWatch({ control, name: "itens" });
  const desconto = useWatch({ control, name: "valor_desconto" });
  const totais = gateway.calcularTotais(
    itens.map((item) => ({
      ...item,
      quantidade: Number.isFinite(item.quantidade) ? item.quantidade : 0,
      valor_unitario: Number.isFinite(item.valor_unitario) ? item.valor_unitario : 0,
    })),
    Number.isFinite(desconto) ? desconto : 0,
  );

  const emDiagnostico = ordem.status === "diagnostico";

  return (
    <form onSubmit={handleSubmit(onSalvar)} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="laudo_tecnico" className="font-semibold text-navy">
          Laudo técnico
        </Label>
        <textarea
          id="laudo_tecnico"
          rows={4}
          placeholder="O que foi encontrado na máquina e o que precisa ser feito."
          aria-invalid={errors.laudo_tecnico ? true : undefined}
          aria-describedby={errors.laudo_tecnico ? "laudo_tecnico-erro" : undefined}
          className={campo}
          {...register("laudo_tecnico")}
        />
        <MensagemErro id="laudo_tecnico-erro" erro={errors.laudo_tecnico} />
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-semibold text-navy">Serviços e peças</legend>

        {fields.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
            Nenhum item. Adicione a mão de obra e as peças do conserto.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold text-navy">
                  <th scope="col" className="w-32 px-3 py-2.5">
                    Tipo
                  </th>
                  <th scope="col" className="px-3 py-2.5">
                    Descrição
                  </th>
                  <th scope="col" className="w-24 px-3 py-2.5">
                    Qtd.
                  </th>
                  <th scope="col" className="w-36 px-3 py-2.5">
                    Valor unit. (R$)
                  </th>
                  <th scope="col" className="w-28 px-3 py-2.5 text-right">
                    Subtotal
                  </th>
                  <th scope="col" className="w-12 px-2 py-2.5">
                    <span className="sr-only">Remover</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {fields.map((field, index) => {
                  const erro = errors.itens?.[index];
                  const n = index + 1;
                  return (
                    <tr key={field.id} className="align-top">
                      <td className="p-2">
                        <select
                          aria-label={`Tipo do item ${n}`}
                          className={campo}
                          {...register(`itens.${index}.tipo`)}
                        >
                          {TIPO_ITEM.map((tipo) => (
                            <option key={tipo} value={tipo}>
                              {ROTULO_TIPO[tipo]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2">
                        <input
                          aria-label={`Descrição do item ${n}`}
                          placeholder="Ex.: Regulagem ou peça trocada"
                          aria-invalid={erro?.descricao ? true : undefined}
                          aria-describedby={erro?.descricao ? `item-${n}-descricao-erro` : undefined}
                          className={campo}
                          {...register(`itens.${index}.descricao`)}
                        />
                        <MensagemErro id={`item-${n}-descricao-erro`} erro={erro?.descricao} />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          step={1}
                          aria-label={`Quantidade do item ${n}`}
                          aria-invalid={erro?.quantidade ? true : undefined}
                          aria-describedby={erro?.quantidade ? `item-${n}-quantidade-erro` : undefined}
                          className={campo}
                          {...register(`itens.${index}.quantidade`, { valueAsNumber: true })}
                        />
                        <MensagemErro id={`item-${n}-quantidade-erro`} erro={erro?.quantidade} />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step={0.01}
                          aria-label={`Valor unitário do item ${n}`}
                          aria-invalid={erro?.valor_unitario ? true : undefined}
                          aria-describedby={erro?.valor_unitario ? `item-${n}-valor-erro` : undefined}
                          className={campo}
                          {...register(`itens.${index}.valor_unitario`, { valueAsNumber: true })}
                        />
                        <MensagemErro id={`item-${n}-valor-erro`} erro={erro?.valor_unitario} />
                      </td>
                      <td className="px-3 py-3 text-right font-medium tabular-nums text-ink">
                        {formatarReais(totais.subtotais[index] ?? 0)}
                      </td>
                      <td className="p-2">
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          aria-label={`Remover o item ${n}`}
                          className="cursor-pointer rounded-lg p-2 text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-destructive"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {TIPO_ITEM.map((tipo) => (
            <Button
              key={tipo}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ tipo, descricao: "", quantidade: 1, valor_unitario: 0 })}
            >
              <Plus className="size-4" aria-hidden="true" />
              Adicionar {ROTULO_TIPO[tipo].toLowerCase()}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valor_desconto" className="font-semibold text-navy">
            Desconto (R$)
          </Label>
          <input
            id="valor_desconto"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.01}
            aria-invalid={errors.valor_desconto ? true : undefined}
            aria-describedby={errors.valor_desconto ? "valor_desconto-erro" : undefined}
            className={campo}
            {...register("valor_desconto", { valueAsNumber: true })}
          />
          <MensagemErro id="valor_desconto-erro" erro={errors.valor_desconto} />
        </div>
        <ResumoTotais totais={totais} />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={salvando || (!emDiagnostico && !isDirty)}>
          {salvando ? "Salvando…" : emDiagnostico ? "Salvar e aguardar aprovação" : "Salvar alterações"}
        </Button>
        {emDiagnostico && (
          <p className="text-xs text-muted-foreground">A OS vai para Aguardando Aprovação.</p>
        )}
      </div>

      {!emDiagnostico && renderEnvio?.(isDirty)}

      {!emDiagnostico && (
        <DecisaoCliente bloqueada={isDirty} registrando={registrandoDecisao} onDecidir={onDecidir} />
      )}
    </form>
  );
}

function MensagemErro({ id, erro }: { id: string; erro: FieldError | undefined }) {
  if (!erro?.message) return null;
  return (
    <p id={id} className="mt-1 text-xs font-medium text-destructive">
      {erro.message}
    </p>
  );
}
