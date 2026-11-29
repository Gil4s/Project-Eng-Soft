import type { TipoItem } from "@costuraos/shared";

export interface ItemCalculoOrcamento {
  tipo: TipoItem;
  quantidade: number;
  valor_unitario: number;
}

export interface TotaisOrcamentoCalculado {
  subtotais: number[];
  valor_servicos: number;
  valor_pecas: number;
  valor_desconto: number;
  valor_total: number;
}

export function arredondarCentavos(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

// Regra de cálculo do orçamento (RF09): subtotais por item, totais separados de serviços e peças,
// desconto e total líquido arredondados para duas casas decimais como NUMERIC(10,2) no PostgreSQL.
export function calcularTotaisOrcamento(
  itens: readonly ItemCalculoOrcamento[],
  desconto: number,
): TotaisOrcamentoCalculado {
  const subtotais = itens.map((item) => arredondarCentavos(item.quantidade * item.valor_unitario));

  const somarPorTipo = (tipo: TipoItem) =>
    arredondarCentavos(
      itens.reduce((acumulado, item, indice) => {
        if (item.tipo !== tipo) return acumulado;
        return acumulado + (subtotais[indice] ?? 0);
      }, 0),
    );

  const valorServicos = somarPorTipo("servico");
  const valorPecas = somarPorTipo("peca");
  const valorDesconto = arredondarCentavos(desconto);

  return {
    subtotais,
    valor_servicos: valorServicos,
    valor_pecas: valorPecas,
    valor_desconto: valorDesconto,
    valor_total: arredondarCentavos(valorServicos + valorPecas - valorDesconto),
  };
}
