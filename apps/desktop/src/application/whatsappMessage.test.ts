import { describe, expect, it } from "vitest";
import {
  montarLinkWaMe,
  montarMensagemAberturaOsWhatsApp,
  montarMensagemOrcamentoWhatsApp,
  normalizarWhatsAppBrasil,
} from "./whatsappMessage";

describe("whatsappMessage (RF10)", () => {
  it("normaliza telefones brasileiros com ou sem código 55 e rejeita inválidos", () => {
    expect(normalizarWhatsAppBrasil("(84) 99812-1234")).toBe("5584998121234");
    expect(normalizarWhatsAppBrasil("084 3317-4410")).toBe("558433174410");
    expect(normalizarWhatsAppBrasil("+55 (84) 99812-1234")).toBe("5584998121234");
    expect(normalizarWhatsAppBrasil("12345")).toBeNull();
    expect(normalizarWhatsAppBrasil(null)).toBeNull();
  });

  it("monta mensagem de orçamento com itens, desconto, link do portal e URL wa.me", () => {
    const texto = montarMensagemOrcamentoWhatsApp({
      numeroOs: "OS-2026-9007",
      clienteNome: "Maria do Carmo Silva",
      maquina: "Juki DDL-8100",
      laudoTecnico: "Capacitor estufado na placa.",
      itens: [
        { tipo: "servico", descricao: "Reparo de placa", quantidade: 1, valor_unitario: 180 },
        { tipo: "peca", descricao: "Kit de capacitores", quantidade: 2, valor_unitario: 25 },
      ],
      valorDesconto: 10,
      portalUrl: "https://portal.costuraos.app",
    });

    expect(texto).toContain("Olá, Maria!");
    expect(texto).toContain("OS-2026-9007");
    expect(texto).toContain("- Reparo de placa (1x): R$ 180,00");
    expect(texto).toContain("- Kit de capacitores (2x): R$ 50,00");
    expect(texto).toContain("Desconto: - R$ 10,00");
    expect(texto).toContain("Total: R$ 220,00");
    expect(texto).toContain("https://portal.costuraos.app");

    const url = montarLinkWaMe("5584998121234", texto);
    expect(url.startsWith("https://wa.me/5584998121234?text=")).toBe(true);
  });

  it("monta comprovante de abertura com acessórios recebidos", () => {
    const texto = montarMensagemAberturaOsWhatsApp({
      numeroOs: "OS-2026-0010",
      clienteNome: "José Arimatéia",
      maquina: "Brother JX4000",
      servicoNome: "Regulagem de ponto e tensão",
      previsaoEntregaFormatada: "30/11/2026",
      acessoriosResumo: ["Pedal elétrico", "Cabo de força"],
    });

    expect(texto).toContain("OS-2026-0010");
    expect(texto).toContain("- Pedal elétrico");
    expect(texto).toContain("- Cabo de força");
    expect(texto).toContain("30/11/2026");
  });
});
