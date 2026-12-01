import { describe, expect, it } from "vitest";
import { formatarEtiquetaLocal, gerarEtiquetaTermica } from "./etiqueta";

describe("etiqueta térmica", () => {
  it("formata etiqueta de 58 mm (32 colunas) com número da OS e acessórios", async () => {
    const texto = await gerarEtiquetaTermica({
      numero_os: "OS-2026-0001",
      cliente_nome: "Maria do Carmo",
      maquina: "Singer Facilita Pro",
      numero_serie: "SG-10483",
      servico_nome: "Regulagem de ponto",
      previsao_entrega: "30/11/2026",
      acessorios: ["Pedal elétrico", "Cabo de força"],
      largura_colunas: 32,
    });

    expect(texto).toContain("COSTURAOS - OFICINA");
    expect(texto).toContain("OS-2026-0001");
    expect(texto).toContain("Serie: SG-10483");
    expect(texto).toContain("- Pedal elétrico");
    expect(texto.split(/\r?\n/)).toContain("Acessorios:");
    expect(texto).not.toContain("RN0");
    expect(texto).toContain("=".repeat(32));
  });

  it("ajusta largura para 80 mm (48 colunas) e trata ausência de acessórios", () => {
    const texto = formatarEtiquetaLocal({
      numero_os: "OS-2026-0002",
      cliente_nome: "José",
      maquina: "Brother JX4000",
      servico_nome: "Lubrificação",
      acessorios: [],
      largura_colunas: 48,
    });

    expect(texto).toContain("- Somente a maquina");
    expect(texto).toContain("=".repeat(48));
  });
});
