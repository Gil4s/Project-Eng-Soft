import { describe, expect, it } from "vitest";
import { STATUS_OS } from "@costuraos/shared";
import { mensagemTransicaoInvalida, podeTransicionar, transicoesPermitidas } from "./statusTransitions";

describe("statusTransitions (RN03, RN04)", () => {
  it("define transições válidas para todos os 8 status da OS", () => {
    for (const status of STATUS_OS) {
      expect(Array.isArray(transicoesPermitidas(status))).toBe(true);
    }
  });

  it("permite o fluxo normal e a pausa por peça (RN04)", () => {
    expect(podeTransicionar("recebida", "diagnostico")).toBe(true);
    expect(podeTransicionar("diagnostico", "aguardando_aprovacao")).toBe(true);
    expect(podeTransicionar("aguardando_aprovacao", "em_bancada")).toBe(true);
    expect(podeTransicionar("aguardando_aprovacao", "recusada")).toBe(true);
    expect(podeTransicionar("em_bancada", "aguardando_peca")).toBe(true);
    expect(podeTransicionar("aguardando_peca", "em_bancada")).toBe(true);
    expect(podeTransicionar("em_bancada", "pronta")).toBe(true);
    expect(podeTransicionar("pronta", "entregue")).toBe(true);
    expect(podeTransicionar("recusada", "entregue")).toBe(true);
  });

  it("bloqueia saltos inválidos e alterações após entregue (RN03)", () => {
    expect(podeTransicionar("recebida", "em_bancada")).toBe(false);
    expect(podeTransicionar("recebida", "pronta")).toBe(false);
    expect(podeTransicionar("diagnostico", "em_bancada")).toBe(false);
    expect(podeTransicionar("aguardando_peca", "pronta")).toBe(false);
    expect(podeTransicionar("entregue", "recebida")).toBe(false);
    expect(transicoesPermitidas("entregue")).toEqual([]);
  });

  it("formata mensagem legível em português para transição inválida", () => {
    expect(mensagemTransicaoInvalida("OS-2026-9001", "recebida", "pronta")).toBe(
      "A OS OS-2026-9001 não pode ir de Recebida para Pronta.",
    );
  });
});
