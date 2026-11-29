import { describe, expect, it } from "vitest";
import { formatPhone, normalizeMobile } from "./format";

describe("normalizeMobile", () => {
  it("aceita DDD + 9 dígitos, com ou sem máscara", () => {
    expect(normalizeMobile("84999991234")).toBe("84999991234");
    expect(normalizeMobile("(84) 99999-1234")).toBe("84999991234");
  });

  it("aceita o +55 na frente e devolve sem ele", () => {
    expect(normalizeMobile("+55 84 99999-1234")).toBe("84999991234");
  });

  it("recusa número sem DDD, sem o 9 ou fixo", () => {
    expect(normalizeMobile("999991234")).toBeNull();
    expect(normalizeMobile("(84) 9999-1234")).toBeNull();
    expect(normalizeMobile("8433334444")).toBeNull();
    expect(normalizeMobile("")).toBeNull();
  });

  it("recusa DDD inválido", () => {
    expect(normalizeMobile("04999991234")).toBeNull();
  });
});

describe("formatPhone", () => {
  it("formata celular de 11 dígitos", () => {
    expect(formatPhone("84999991234")).toBe("(84) 99999-1234");
  });
});
