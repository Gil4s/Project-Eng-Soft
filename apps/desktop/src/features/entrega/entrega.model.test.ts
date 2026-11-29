import type { ChecklistAcessorios } from "@costuraos/shared";
import { describe, expect, it } from "vitest";
import {
  BASE_LEGAL_GARANTIA,
  DIAS_GARANTIA_LEGAL,
  calcularDataValidadeGarantia,
  extrairItensChecklistEntrada,
  formatarDataHora,
  formatarMoeda,
  gerarPayloadPixSandbox,
  montarLinkWhatsAppGarantia,
  normalizarWhatsAppParaWaMe,
  todosItensConferidos,
  type TermoGarantia,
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

describe("garantia de 90 dias, PIX Sandbox e WhatsApp (CSU09, CSU10)", () => {
  it("calcula exatamente 90 dias corridos de validade para a garantia legal (RN06)", () => {
    const validade = calcularDataValidadeGarantia("2026-11-22T15:00:00.000Z");
    expect(validade).toBe("2027-02-20T15:00:00.000Z");
  });

  it("gera payload PIX Sandbox contendo referência da OS e valor", () => {
    const payload = gerarPayloadPixSandbox("OS-2026-9001", 60, "mp-sbx-pix-0001");
    expect(payload).toContain("br.gov.bcb.pix");
    expect(payload).toContain("60.00");
    expect(payload).toContain("OS20269001");
  });

  it("normaliza números brasileiros para wa.me e monta link do termo de garantia", () => {
    expect(normalizarWhatsAppParaWaMe("(84) 99812-1234")).toBe("5584998121234");
    expect(normalizarWhatsAppParaWaMe("+55 (84) 99812-1234")).toBe("5584998121234");
    expect(normalizarWhatsAppParaWaMe("123")).toBeNull();
    expect(normalizarWhatsAppParaWaMe(null)).toBeNull();

    const termo: TermoGarantia = {
      codigoTermo: "GAR-2026-9001-01",
      ordemId: "os-1",
      numeroOs: "OS-2026-9001",
      clienteNome: "Maria do Carmo Silva",
      clienteCpfCnpj: "123.456.789-00",
      clienteWhatsapp: "(84) 99812-1234",
      maquina: "Singer Facilita Pro 2968",
      numeroSerie: "SG-2968-10483",
      laudoTecnico: "Tensão regulada.",
      itensCobertos: [
        {
          tipo: "servico",
          descricao: "Regulagem de ponto e tensão",
          quantidade: 1,
          valor_unitario: 60,
          subtotal: 60,
        },
      ],
      pagamento: {
        id: "pag-1",
        ordem_servico_id: "os-1",
        metodo: "pix",
        status: "aprovado",
        id_gateway_sandbox: "mp-sbx-pix-0001",
        valor: 60,
        data_pagamento: "2026-11-22T15:00:00.000Z",
      },
      dataRetirada: "2026-11-22T15:00:00.000Z",
      dataValidadeGarantia: "2027-02-20T15:00:00.000Z",
      diasGarantia: DIAS_GARANTIA_LEGAL,
      baseLegal: BASE_LEGAL_GARANTIA,
    };

    const link = montarLinkWhatsAppGarantia(termo);
    expect(link).not.toBeNull();
    expect(link?.url.startsWith("https://wa.me/5584998121234?text=")).toBe(true);
    expect(link?.texto).toContain("GAR-2026-9001-01");
    expect(link?.texto).toContain("90 dias");

    expect(montarLinkWhatsAppGarantia({ ...termo, clienteWhatsapp: null })).toBeNull();
  });
});
