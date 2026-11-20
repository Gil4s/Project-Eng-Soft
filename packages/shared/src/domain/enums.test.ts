import { describe, expect, it } from "vitest";
import { STATUS_OS, STATUS_OS_LABEL, TIPO_TEMPO } from "./enums";

describe("enums do domínio", () => {
  it("tem os 8 status da OS do schema.sql, com rótulo para cada um", () => {
    expect(STATUS_OS).toHaveLength(8);
    for (const status of STATUS_OS) {
      expect(STATUS_OS_LABEL[status]).toBeTruthy();
    }
  });

  it("só aceita as duas triagens de tempo (RN02)", () => {
    expect(TIPO_TEMPO).toEqual(["rapido_40min", "complexo_4h"]);
  });
});
