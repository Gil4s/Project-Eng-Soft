import { describe, expect, it } from "vitest";
import { formatWindowClock, msUntilNextMinute } from "./windowClock";

describe("windowClock", () => {
  it("formata data e hora com zero à esquerda", () => {
    const dt = new Date(2026, 10, 5, 8, 7, 15, 0);
    expect(formatWindowClock(dt)).toEqual({ date: "05/11", time: "08:07" });
  });

  it("calcula milissegundos até a virada do próximo minuto", () => {
    const dt = new Date(2026, 10, 29, 13, 20, 45, 500);
    expect(msUntilNextMinute(dt)).toBe(14_500);
  });
});
