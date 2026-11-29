import type { SupabaseClient } from "@costuraos/shared";
import { describe, expect, it, vi } from "vitest";
import { criarOrcamentoGatewaySupabase } from "./orcamento.gateway.supabase";

function criarMockQuery(resultado: unknown) {
  return {
    select: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(resultado),
    single: vi.fn().mockResolvedValue(resultado),
    then: (resolve: (val: unknown) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(resultado).then(resolve, reject),
  };
}

describe("orcamento.gateway.supabase", () => {
  it("salva laudo, recria itens e move OS em diagnóstico para aguardando_aprovacao", async () => {
    const buscaOrdem = criarMockQuery({
      data: { id: "os-1", numero_os: "OS-2026-9006", status: "diagnostico" },
      error: null,
    });
    const deleteItens = criarMockQuery({ data: null, error: null });
    const insertItens = criarMockQuery({ data: null, error: null });
    const updateOrdem = criarMockQuery({ data: null, error: null });
    const insertHistorico = criarMockQuery({ data: null, error: null });

    let chamadasOs = 0;
    let chamadasItens = 0;
    const from = vi.fn((tabela: string) => {
      if (tabela === "ordens_servico") {
        chamadasOs += 1;
        return chamadasOs === 1 ? buscaOrdem : updateOrdem;
      }
      if (tabela === "itens_servico_peca") {
        chamadasItens += 1;
        return chamadasItens === 1 ? deleteItens : insertItens;
      }
      return insertHistorico;
    });

    const client = {
      from,
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { email: "tecnico@costuraos.test" } }, error: null }),
      },
    } as unknown as SupabaseClient;

    const gateway = criarOrcamentoGatewaySupabase({
      getClient: () => client,
      agora: () => new Date("2026-11-29T14:00:00.000Z"),
    });

    await gateway.salvarOrcamento({
      ordemId: "os-1",
      laudo_tecnico: "Tensão inferior desregulada e mola gasta.",
      itens: [
        { tipo: "servico", descricao: "Regulagem completa", quantidade: 1, valor_unitario: 80 },
        { tipo: "peca", descricao: "Mola tensora", quantidade: 2, valor_unitario: 15 },
      ],
      valor_desconto: 10,
    });

    expect(insertItens.insert).toHaveBeenCalledWith([
      expect.objectContaining({ descricao: "Regulagem completa", subtotal: 80 }),
      expect.objectContaining({ descricao: "Mola tensora", subtotal: 30 }),
    ]);
    expect(updateOrdem.update).toHaveBeenCalledWith({
      laudo_tecnico: "Tensão inferior desregulada e mola gasta.",
      valor_servicos: 80,
      valor_pecas: 30,
      valor_desconto: 10,
      valor_total: 100,
      status: "aguardando_aprovacao",
    });
    expect(insertHistorico.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        status_anterior: "diagnostico",
        status_novo: "aguardando_aprovacao",
        responsavel: "tecnico@costuraos.test",
      }),
    );
  });

  it("gera mensagem do WhatsApp com link wa.me a partir dos dados gravados", async () => {
    const queryOrdem = criarMockQuery({
      data: {
        id: "os-7",
        numero_os: "OS-2026-9007",
        laudo_tecnico: "Capacitor estufado.",
        valor_desconto: "0",
        clientes: { nome: "Ateliê Ponto Certo", whatsapp: "(84) 99440-9015" },
        equipamentos: { marca: "Juki", modelo: "DDL-8100" },
      },
      error: null,
    });
    const queryItens = criarMockQuery({
      data: [{ tipo: "servico", descricao: "Reparo de placa", quantidade: 1, valor_unitario: 180 }],
      error: null,
    });

    const from = vi.fn((tabela: string) => (tabela === "ordens_servico" ? queryOrdem : queryItens));
    const client = { from } as unknown as SupabaseClient;
    const gateway = criarOrcamentoGatewaySupabase({
      getClient: () => client,
      portalUrl: "https://portal.costuraos.app",
    });

    const mensagem = await gateway.gerarMensagemWhatsApp("os-7");
    expect(mensagem).not.toBeNull();
    expect(mensagem?.url).toContain("https://wa.me/5584994409015?text=");
    expect(mensagem?.texto).toContain("OS-2026-9007");
    expect(mensagem?.texto).toContain("R$ 180,00");
  });
});
