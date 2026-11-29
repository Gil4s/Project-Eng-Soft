import { describe, expect, it } from "vitest";
import {
  formatCpfCnpj,
  formatCpfCnpjInput,
  formatPhone,
  formatPhoneInput,
  normalizeMobile,
  onlyDigits,
} from "./format";

describe("format", () => {
  it("remove tudo que não é dígito", () => {
    expect(onlyDigits("(84) 99999-1234")).toBe("84999991234");
    expect(onlyDigits("123.456.789-01")).toBe("12345678901");
  });

  it("formata telefone fixo, celular e número com código 55", () => {
    expect(formatPhone("84999991234")).toBe("(84) 99999-1234");
    expect(formatPhone("8433174410")).toBe("(84) 3317-4410");
    expect(formatPhone("5584999991234")).toBe("(84) 99999-1234");
    expect(formatPhone("123")).toBe("123");
  });

  it("aplica máscara progressiva ao digitar telefone", () => {
    expect(formatPhoneInput("")).toBe("");
    expect(formatPhoneInput("84")).toBe("(84");
    expect(formatPhoneInput("849981")).toBe("(84) 9981");
    expect(formatPhoneInput("8433174410")).toBe("(84) 3317-4410");
    expect(formatPhoneInput("84998121234")).toBe("(84) 99812-1234");
  });

  it("valida celular brasileiro com DDD", () => {
    expect(normalizeMobile("(84) 99999-1234")).toBe("84999991234");
    expect(normalizeMobile("+55 84 99999-1234")).toBe("84999991234");
    expect(normalizeMobile("8433174410")).toBeNull();
    expect(normalizeMobile("00999991234")).toBeNull();
  });

  it("formata CPF e CNPJ tanto para exibição quanto ao digitar", () => {
    expect(formatCpfCnpj("12345678901")).toBe("123.456.789-01");
    expect(formatCpfCnpj("12345678000199")).toBe("12.345.678/0001-99");
    expect(formatCpfCnpjInput("12345678901")).toBe("123.456.789-01");
    expect(formatCpfCnpjInput("12345678000199")).toBe("12.345.678/0001-99");
  });
});
