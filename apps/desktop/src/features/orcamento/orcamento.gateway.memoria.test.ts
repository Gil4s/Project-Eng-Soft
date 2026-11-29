import { describe, expect, it } from "vitest";
import {
  calcularTotaisProvisorio,
  criarOrcamentoGatewayMemoria,
  montarLinkWaMe,
  montarMensagemOrcamento,
  normalizarWhatsApp,
  type OrdemMemoria,
} from "./orcamento.gateway.memoria";
import { criarSchemaOrcamento } from "./orcamento.schema";
import { formatarReais, type ItemOrcamento } from "./orcamento.model";

const servico = (valor: number, quantidade = 1): ItemOrcamento => ({
  tipo: "servico",
  descricao: "Regulagem",
  quantidade,
  valor_unitario: valor,
});
const peca = (valor: number, quantidade = 1): ItemOrcamento => ({
  tipo: "peca",
  descricao: "Agulha",
  quantidade,
  valor_unitario: valor,
});

function ordem(id: string, status: OrdemMemoria["status"]): OrdemMemoria {
  return {
    id,
    numero_os: `OS-2026-${id}`,
    status,
    cliente_nome: "Cliente",
    cliente_whatsapp: "(84) 99812-3344",
    maquina: "Singer 2250",
    defeito_relatado: "Pula ponto.",
  };
}

describe("cálculo provisório do orçamento", () => {
  it("separa serviços e peças, aplica o desconto e devolve o subtotal de cada item", () => {
    const totais = calcularTotaisProvisorio([servico(80), peca(12.5, 3), servico(40)], 10);
    expect(totais).toEqual({
      subtotais: [80, 37.5, 40],
      valor_servicos: 120,
      valor_pecas: 37.5,
      valor_desconto: 10,
      valor_total: 147.5,
    });
  });

  it("arredonda para centavos sem erro de ponto flutuante", () => {
    const totais = calcularTotaisProvisorio([peca(0.1, 3), peca(0.2)], 0);
    expect(totais.valor_pecas).toBe(0.5);
    expect(calcularTotaisProvisorio([peca(19.99, 3)], 0).valor_total).toBe(59.97);
  });

  it("aceita orçamento sem itens", () => {
    expect(calcularTotaisProvisorio([], 0).valor_total).toBe(0);
  });
});

describe("validação do orçamento", () => {
  const schema = criarSchemaOrcamento(calcularTotaisProvisorio);
  const valido = { laudo_tecnico: "Lançadeira desregulada.", itens: [servico(80)], valor_desconto: 0 };

  it("aceita um orçamento completo", () => {
    expect(schema.safeParse(valido).success).toBe(true);
  });

  it("exige o laudo", () => {
    const resultado = schema.safeParse({ ...valido, laudo_tecnico: "   " });
    expect(resultado.error?.issues[0]?.message).toBe("Escreva o laudo técnico.");
  });

  it("recusa desconto maior que a soma dos itens", () => {
    const resultado = schema.safeParse({ ...valido, valor_desconto: 80.01 });
    expect(resultado.error?.issues[0]).toMatchObject({
      path: ["valor_desconto"],
      message: "O desconto não pode ser maior que a soma dos serviços e peças.",
    });
  });

  it("recusa quantidade zero, fracionada ou vazia e valor negativo", () => {
    const erros = (item: ItemOrcamento) =>
      schema.safeParse({ ...valido, itens: [item] }).error?.issues.map((issue) => issue.message);

    expect(erros(servico(80, 0))).toEqual(["A quantidade mínima é 1."]);
    expect(erros(servico(80, 1.5))).toEqual(["Use um número inteiro."]);
    expect(erros(servico(80, Number.NaN))).toEqual(["Informe a quantidade."]);
    expect(erros(servico(-1))).toEqual(["O valor não pode ser negativo."]);
  });
});

describe("gateway de orçamento em memória", () => {
  it("salvar o orçamento de uma OS em diagnóstico leva para Aguardando Aprovação (CSU06, passo 4)", async () => {
    const gateway = criarOrcamentoGatewayMemoria({
      ordens: [ordem("1", "diagnostico")],
      responsavel: "Técnico",
    });

    await gateway.salvarOrcamento({
      ordemId: "1",
      laudo_tecnico: "Lançadeira desregulada.",
      itens: [servico(80)],
      valor_desconto: 0,
    });

    expect(gateway.statusAtual("1")).toBe("aguardando_aprovacao");
    expect(gateway.historico()).toMatchObject([
      { status_anterior: "diagnostico", status_novo: "aguardando_aprovacao", responsavel: "Técnico" },
    ]);
    expect((await gateway.obterOrcamento("1")).itens).toEqual([servico(80)]);
  });

  it("editar um orçamento já enviado não muda o status", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [ordem("1", "aguardando_aprovacao")] });

    await gateway.salvarOrcamento({
      ordemId: "1",
      laudo_tecnico: "Laudo.",
      itens: [servico(80)],
      valor_desconto: 5,
    });

    expect(gateway.statusAtual("1")).toBe("aguardando_aprovacao");
    expect(gateway.historico()).toHaveLength(0);
  });

  it("aprovação leva para Em Bancada (RN03) e recusa para Recusada", async () => {
    const gateway = criarOrcamentoGatewayMemoria({
      ordens: [ordem("1", "aguardando_aprovacao"), ordem("2", "aguardando_aprovacao")],
    });

    await gateway.registrarDecisao({ ordemId: "1", decisao: "aprovado" });
    await gateway.registrarDecisao({ ordemId: "2", decisao: "recusado" });

    expect(gateway.statusAtual("1")).toBe("em_bancada");
    expect(gateway.statusAtual("2")).toBe("recusada");
    expect((await gateway.listarOrdens()).map((o) => o.id)).toEqual([]);
  });

  it("não registra decisão de OS que ainda não tem orçamento enviado", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [ordem("1", "diagnostico")] });

    await expect(gateway.registrarDecisao({ ordemId: "1", decisao: "aprovado" })).rejects.toThrow(
      "não está aguardando a decisão do cliente",
    );
    expect(gateway.statusAtual("1")).toBe("diagnostico");
  });

  it("recusa gravar desconto maior que o orçamento", async () => {
    const gateway = criarOrcamentoGatewayMemoria({ ordens: [ordem("1", "diagnostico")] });

    await expect(
      gateway.salvarOrcamento({
        ordemId: "1",
        laudo_tecnico: "Laudo.",
        itens: [servico(10)],
        valor_desconto: 20,
      }),
    ).rejects.toThrow("desconto");
    expect(gateway.statusAtual("1")).toBe("diagnostico");
  });
});

describe("formatarReais", () => {
  it("usa o formato brasileiro", () => {
    expect(formatarReais(1234.5)).toBe("R$ 1.234,50");
  });
});

describe("mensagem do WhatsApp provisória (CSU07)", () => {
  it("normaliza o número para o wa.me com o código do Brasil", () => {
    expect(normalizarWhatsApp("(84) 99812-3344")).toBe("5584998123344");
    expect(normalizarWhatsApp("84 3312-3344")).toBe("558433123344");
    expect(normalizarWhatsApp("+55 84 99812-3344")).toBe("5584998123344");
    expect(normalizarWhatsApp("084998123344")).toBe("5584998123344");
  });

  it("recusa número curto, longo ou vazio", () => {
    expect(normalizarWhatsApp("99812-3344")).toBeNull();
    expect(normalizarWhatsApp("123456789012345")).toBeNull();
    expect(normalizarWhatsApp("")).toBeNull();
    expect(normalizarWhatsApp(null)).toBeNull();
  });

  const dados = {
    numero_os: "OS-2026-0042",
    cliente_nome: "Ana Beatriz Souza",
    maquina: "Brother JX4000",
    orcamento: {
      laudo_tecnico: "Motor gasto.",
      itens: [servico(120), peca(12.5, 2)],
      valor_desconto: 5,
    },
  };

  it("monta o texto com OS, máquina, laudo, itens, desconto e total (ED1)", () => {
    expect(montarMensagemOrcamento(dados)).toBe(
      [
        "Olá, Ana! O orçamento da sua máquina Brother JX4000 (OS-2026-0042) está pronto.",
        "",
        "Laudo: Motor gasto.",
        "",
        "Serviços e peças:",
        "- Regulagem (1x): R$ 120,00",
        "- Agulha (2x): R$ 25,00",
        "Desconto: - R$ 5,00",
        "Total: R$ 140,00",
        "",
        "Responda esta mensagem para aprovar ou recusar o orçamento.",
      ].join("\n"),
    );
  });

  it("inclui o portal só quando o endereço existe e omite desconto zerado", () => {
    const texto = montarMensagemOrcamento({
      ...dados,
      orcamento: { ...dados.orcamento, valor_desconto: 0 },
      portalUrl: "https://portal.exemplo",
    });
    expect(texto).toContain("Acompanhe pelo portal https://portal.exemplo com o número da OS");
    expect(texto).not.toContain("Desconto");
  });

  it("codifica o texto no link wa.me", () => {
    expect(montarLinkWaMe("5584998123344", "Total: R$ 10,00\nOk & obrigado")).toBe(
      "https://wa.me/5584998123344?text=Total%3A%20R%24%2010%2C00%0AOk%20%26%20obrigado",
    );
  });

  it("não gera mensagem para OS sem orçamento salvo nem para cliente sem WhatsApp", async () => {
    const gateway = criarOrcamentoGatewayMemoria({
      ordens: [ordem("1", "diagnostico"), { ...ordem("2", "aguardando_aprovacao"), cliente_whatsapp: null }],
    });
    expect(await gateway.gerarMensagemWhatsApp("1")).toBeNull();
    expect(await gateway.gerarMensagemWhatsApp("2")).toBeNull();
  });
});
