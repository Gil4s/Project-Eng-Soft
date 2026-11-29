import { TIPO_ITEM } from "@costuraos/shared";
import { z } from "zod";
import type { OrcamentoGateway } from "./orcamento.gateway";

const LIMITE_DESCRICAO = 150; // itens_servico_peca.descricao é VARCHAR(150)
const VALOR_MAXIMO = 99_999_999.99; // NUMERIC(10,2)

const numero = (mensagem: string) => z.number({ error: mensagem }).refine(Number.isFinite, mensagem);

const itemSchema = z.object({
  tipo: z.enum(TIPO_ITEM),
  descricao: z
    .string()
    .trim()
    .min(1, "Descreva o item.")
    .max(LIMITE_DESCRICAO, `Use até ${LIMITE_DESCRICAO} caracteres.`),
  quantidade: numero("Informe a quantidade.").pipe(
    z.number().int("Use um número inteiro.").min(1, "A quantidade mínima é 1."),
  ),
  valor_unitario: numero("Informe o valor.").pipe(
    z.number().min(0, "O valor não pode ser negativo.").max(VALOR_MAXIMO, "Valor alto demais."),
  ),
});

// O cálculo vem do gateway (regra do Lucas), para a validação do desconto usar a mesma conta da tela.
export function criarSchemaOrcamento(calcularTotais: OrcamentoGateway["calcularTotais"]) {
  return z
    .object({
      laudo_tecnico: z.string().trim().min(1, "Escreva o laudo técnico."),
      itens: z.array(itemSchema),
      valor_desconto: numero("Informe o desconto (0 se não houver).").pipe(
        z.number().min(0, "O desconto não pode ser negativo."),
      ),
    })
    .superRefine((orcamento, ctx) => {
      // O zod 4 roda este passo mesmo com erro nos itens. Com item inválido o total não diz nada,
      // e o aviso de desconto só confundiria: o erro do item já aparece.
      if (!orcamento.itens.every((item) => itemSchema.safeParse(item).success)) return;

      if (calcularTotais(orcamento.itens, orcamento.valor_desconto).valor_total < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["valor_desconto"],
          message: "O desconto não pode ser maior que a soma dos serviços e peças.",
        });
      }
    });
}

export type OrcamentoFormValues = z.infer<ReturnType<typeof criarSchemaOrcamento>>;
