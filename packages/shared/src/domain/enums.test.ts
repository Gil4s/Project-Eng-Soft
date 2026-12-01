import { describe, expect, it } from "vitest";
import {
  STATUS_OCUPA_BANCADA,
  STATUS_OS,
  STATUS_OS_LABEL,
  TIPO_MAQUINA,
  TIPO_MAQUINA_LABEL,
  TIPO_TEMPO,
  TIPO_TEMPO_LABEL,
} from "./enums";

describe("enums do domínio", () => {
  it("tem os 8 status da OS do schema.sql, com rótulo para cada um", () => {
    expect(STATUS_OS).toHaveLength(8);
    for (const status of STATUS_OS) {
      expect(STATUS_OS_LABEL[status]).toBeTruthy();
    }
  });

  it("só aceita as duas modalidades de triagem (RN02), com rótulo para cada uma", () => {
    expect(TIPO_TEMPO).toEqual(["rapido_40min", "complexo_4h"]);
    for (const tipo of TIPO_TEMPO) {
      expect(TIPO_TEMPO_LABEL[tipo]).toBeTruthy();
    }
  });

  it("tem rótulo em português para todos os tipos de máquina", () => {
    expect(TIPO_MAQUINA).toEqual([
      "domestica_mecanica",
      "domestica_eletronica",
      "industrial_reta",
      "industrial_zigue_zague",
      "industrial_transporte_duplo_triplo",
      "overlock_interlock",
      "galoneira",
      "caseadeira",
      "botoneira",
      "travete",
      "ponto_invisivel",
      "bordadeira_computadorizada",
      "quilting",
      "outra",
    ]);
    for (const tipo of TIPO_MAQUINA) {
      expect(TIPO_MAQUINA_LABEL[tipo]).toBeTruthy();
    }
  });

  it("conta na agenda só as OS que ainda vão para a bancada (RF08)", () => {
    expect(STATUS_OCUPA_BANCADA).not.toContain("pronta");
    expect(STATUS_OCUPA_BANCADA).not.toContain("entregue");
    expect(STATUS_OCUPA_BANCADA).not.toContain("recusada");
    for (const status of STATUS_OCUPA_BANCADA) {
      expect(STATUS_OS).toContain(status);
    }
  });
});
