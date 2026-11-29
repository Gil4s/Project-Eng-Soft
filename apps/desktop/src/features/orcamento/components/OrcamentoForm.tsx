import { zodResolver } from "@hookform/resolvers/zod";
import { TIPO_ITEM, type TipoItem } from "@costuraos/shared";
import { Plus, Trash2 } from "lucide-react";
import { useMemo, type ReactNode } from "react";
import { useFieldArray, useForm, useWatch, type FieldError } from "react-hook-form";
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
  "w-full rounded border border-ink/20 bg-white px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-navy aria-[invalid=true]:border-red-500";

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

  // Totais ao vivo: campo numérico vazio vale 0 até ser preenchido.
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
      <div className="flex flex-col gap-1">
        <label htmlFor="laudo_tecnico" className="font-semibold text-navy">
          Laudo técnico
        </label>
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
        <legend className="mb-2 font-semibold text-navy">Serviços e peças</legend>

        {fields.length === 0 ? (
          <p className="rounded-md border border-dashed border-ink/20 p-4 text-sm text-ink/70">
            Nenhum item. Adicione a mão de obra e as peças do conserto.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-ink/70">
                  <th scope="col" className="w-32 pb-2 font-medium">
                    Tipo
                  </th>
                  <th scope="col" className="pb-2 font-medium">
                    Descrição
                  </th>
                  <th scope="col" className="w-24 pb-2 font-medium">
                    Qtd.
                  </th>
                  <th scope="col" className="w-32 pb-2 font-medium">
                    Valor unit. (R$)
                  </th>
                  <th scope="col" className="w-28 pb-2 text-right font-medium">
                    Subtotal
                  </th>
                  <th scope="col" className="w-12 pb-2">
                    <span className="sr-only">Remover</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => {
                  const erro = errors.itens?.[index];
                  const n = index + 1;
                  return (
                    <tr key={field.id} className="align-top">
                      <td className="py-1 pr-2">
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
                      <td className="py-1 pr-2">
                        <input
                          aria-label={`Descrição do item ${n}`}
                          aria-invalid={erro?.descricao ? true : undefined}
                          aria-describedby={erro?.descricao ? `item-${n}-descricao-erro` : undefined}
                          className={campo}
                          {...register(`itens.${index}.descricao`)}
                        />
                        <MensagemErro id={`item-${n}-descricao-erro`} erro={erro?.descricao} />
                      </td>
                      <td className="py-1 pr-2">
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
                      <td className="py-1 pr-2">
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
                      <td className="py-2.5 pr-2 text-right tabular-nums">
                        {formatarReais(totais.subtotais[index] ?? 0)}
                      </td>
                      <td className="py-1">
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          aria-label={`Remover o item ${n}`}
                          className="rounded p-2 text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-700"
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
            <button
              key={tipo}
              type="button"
              onClick={() => append({ tipo, descricao: "", quantidade: 1, valor_unitario: 0 })}
              className="flex items-center gap-1 rounded border border-navy/30 px-3 py-1.5 text-sm text-navy hover:bg-navy/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
              <Plus className="size-4" aria-hidden="true" />
              Adicionar {ROTULO_TIPO[tipo].toLowerCase()}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-6 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:items-start">
        <div className="flex flex-col gap-1">
          <label htmlFor="valor_desconto" className="font-semibold text-navy">
            Desconto (R$)
          </label>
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
        <button
          type="submit"
          disabled={salvando || (!emDiagnostico && !isDirty)}
          className="rounded bg-navy px-4 py-2 font-semibold text-paper hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-50"
        >
          {salvando ? "Salvando…" : emDiagnostico ? "Salvar e aguardar aprovação" : "Salvar alterações"}
        </button>
        {emDiagnostico && <p className="text-sm text-ink/70">A OS vai para Aguardando Aprovação.</p>}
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
    <p id={id} className="text-sm text-red-700">
      {erro.message}
    </p>
  );
}
