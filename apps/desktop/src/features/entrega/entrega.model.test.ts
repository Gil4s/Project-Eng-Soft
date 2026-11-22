import type { ChecklistAcessorios } from "@costuraos/shared";
import { describe, expect, it } from "vitest";
import {
  extrairItensChecklistEntrada,
  formatarDataHora,
  formatarMoeda,
  todosItensConferidos,
} from "./entrega.model";

function criarChecklistBase(parcial: Partial<ChecklistAcessorios> = {}): ChecklistAcessorios {
  return {
    id: "chk-1",
    ordem_servico_id: "os-1",
    pedal_eletrico: false,
    cabo_forca: false,
    caixa_bobina: false,
    quantidade_bobinas: 0,
    calcador_instalado: false,
    calcadores_adicionais: null,
    bastidores_bordar: null,
    outros_itens: null,
    conferido_entrada_em: "2026-11-18T12:10:00.000Z",
    conferido_devolucao_em: null,
    ...parcial,
  };
}

describe("extrairItensChecklistEntrada", () => {
  it("extrai todos os itens marcados na entrada, incluindo quantidade de bobinas e textos extras", () => {
    const checklist = criarChecklistBase({
      pedal_eletrico: true,
      cabo_forca: true,
      caixa_bobina: true,
      quantidade_bobinas: 3,
      calcador_instalado: true,
      calcadores_adicionais: "Calcador de zíper",
      bastidores_bordar: "Bastidor 10x10 cm",
      outros_itens: "  Capa protetora  ",
    });

    const itens = extrairItensChecklistEntrada(checklist);

    expect(itens.map((item) => item.chave)).toEqual([
      "pedal_eletrico",
      "cabo_forca",
      "caixa_bobina",
      "quantidade_bobinas",
      "calcador_instalado",
      "calcadores_adicionais",
      "bastidores_bordar",
      "outros_itens",
    ]);
    expect(itens.find((item) => item.chave === "quantidade_bobinas")?.rotulo).toBe("3 bobinas");
    expect(itens.find((item) => item.chave === "outros_itens")?.detalhe).toBe("Capa protetora");
  });

  it("usa singular para 1 bobina e ignora textos vazios ou apenas espaços", () => {
    const checklist = criarChecklistBase({
      quantidade_bobinas: 1,
      calcadores_adicionais: "   ",
      bastidores_bordar: "",
      outros_itens: null,
    });

    const itens = extrairItensChecklistEntrada(checklist);
    expect(itens).toHaveLength(1);
    expect(itens[0]?.rotulo).toBe("1 bobina");
  });

  it("retorna lista vazia quando nenhum acessório foi registrado na entrada", () => {
    const itens = extrairItensChecklistEntrada(criarChecklistBase());
    expect(itens).toEqual([]);
    expect(todosItensConferidos(itens, new Set())).toBe(true);
  });
});

describe("todosItensConferidos e formatadores", () => {
  it("só libera conferência completa quando todas as chaves esperadas estão marcadas", () => {
    const itens = extrairItensChecklistEntrada(
      criarChecklistBase({ pedal_eletrico: true, cabo_forca: true }),
    );

    expect(todosItensConferidos(itens, new Set(["pedal_eletrico"]))).toBe(false);
    expect(todosItensConferidos(itens, new Set(["pedal_eletrico", "cabo_forca"]))).toBe(true);
  });

  it("formata valores em reais e datas ISO em PT-BR", () => {
    expect(formatarMoeda(300)).toBe("R$ 300,00");
    expect(formatarDataHora(null)).toBeNull();
    expect(formatarDataHora("invalida")).toBeNull();
    expect(formatarDataHora("2026-11-18T12:10:00.000Z")).toContain("2026");
  });
});
