import { describe, expect, it } from "vitest";
import { arredondarCentavos, calcularTotaisOrcamento } from "./budgetCalculator";

describe("budgetCalculator (RF09)", () => {
  it("calcula subtotais, separa serviços de peças e aplica o desconto", () => {
    const totais = calcularTotaisOrcamento(
      [
        { tipo: "servico", quantidade: 1, valor_unitario: 120 },
        { tipo: "peca", quantidade: 2, valor_unitario: 35.5 },
        { tipo: "servico", quantidade: 1, valor_unitario: 45 },
      ],
      16,
    );

    expect(totais).toEqual({
      subtotais: [120, 71, 45],
      valor_servicos: 165,
      valor_pecas: 71,
      valor_desconto: 16,
      valor_total: 220,
    });
  });

  it("evita imprecisão de ponto flutuante em centavos", () => {
    expect(arredondarCentavos(0.1 + 0.2)).toBe(0.3);
    const totais = calcularTotaisOrcamento([{ tipo: "peca", quantidade: 3, valor_unitario: 19.99 }], 0.02);
    expect(totais.subtotais).toEqual([59.97]);
    expect(totais.valor_total).toBe(59.95);
  });

  it("retorna total negativo quando desconto excede o bruto para validação da camada de uso", () => {
    const totais = calcularTotaisOrcamento([{ tipo: "servico", quantidade: 1, valor_unitario: 50 }], 60);
    expect(totais.valor_total).toBe(-10);
  });
});
