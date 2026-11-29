import { describe, expect, it } from "vitest";
import { gerarProximoNumeroOs } from "./serviceOrderNumber";

describe("serviceOrderNumber (RF05)", () => {
  it("inicia em OS-AAAA-0001 quando não há ordens no ano", () => {
    expect(gerarProximoNumeroOs([], 2026)).toBe("OS-2026-0001");
  });

  it("ignora a faixa de demonstração 9001–9009 e segue a sequência operacional", () => {
    expect(gerarProximoNumeroOs(["OS-2026-9001", "OS-2026-9009"], 2026)).toBe("OS-2026-0001");
    expect(gerarProximoNumeroOs(["OS-2026-0001", "OS-2026-0004", "OS-2026-9009"], 2026)).toBe("OS-2026-0005");
  });

  it("separa a contagem por ano", () => {
    expect(gerarProximoNumeroOs(["OS-2025-0042", "OS-2026-0002"], 2026)).toBe("OS-2026-0003");
    expect(gerarProximoNumeroOs(["OS-2025-0042"], 2026)).toBe("OS-2026-0001");
  });
});
