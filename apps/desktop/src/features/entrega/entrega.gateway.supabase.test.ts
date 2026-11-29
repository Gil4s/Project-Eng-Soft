import type { SupabaseClient } from "@costuraos/shared";
import { describe, expect, it, vi } from "vitest";
import { DevolucaoIncompletaError, PagamentoRecusadoError } from "./entrega.gateway";
import { criarEntregaGatewaySupabase } from "./entrega.gateway.supabase";

function criarMockQuery(resultado: unknown) {
  return {
    select: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(resultado),
    single: vi.fn().mockResolvedValue(resultado),
    then: (resolve: (val: unknown) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(resultado).then(resolve, reject),
  };
}

const linhaPronta = {
  id: "os-1",
  numero_os: "OS-2026-9001",
  status: "pronta",
  laudo_tecnico: "Tensão regulada.",
  valor_servicos: 60,
  valor_pecas: 0,
  valor_desconto: 0,
  valor_total: 60,
  data_entrada: "2026-11-26T12:00:00.000Z",
  clientes: { nome: "Maria do Carmo", cpf_cnpj: null, whatsapp: "(84) 99812-1234" },
  equipamentos: { marca: "Singer", modelo: "Facilita Pro", numero_serie: "SG-10483" },
  checklists_acessorios: {
    id: "chk-1",
    ordem_servico_id: "os-1",
    pedal_eletrico: true,
    cabo_forca: true,
    caixa_bobina: false,
    quantidade_bobinas: 0,
    calcador_instalado: false,
    calcadores_adicionais: null,
    bastidores_bordar: null,
    outros_itens: null,
    conferido_entrada_em: "2026-11-26T12:00:00.000Z",
    conferido_devolucao_em: null,
  },
  itens_servico_peca: [
    { tipo: "servico", descricao: "Regulagem", quantidade: 1, valor_unitario: 60, subtotal: 60 },
  ],
};

describe("entrega.gateway.supabase", () => {
  it("recusa devolução quando falta conferir algum acessório da entrada (RN01)", async () => {
    const queryOrdem = criarMockQuery({ data: linhaPronta, error: null });
    const client = { from: vi.fn(() => queryOrdem) } as unknown as SupabaseClient;
    const gateway = criarEntregaGatewaySupabase({ getClient: () => client });

    await expect(
      gateway.confirmarDevolucao({ ordemId: "os-1", itensConferidos: ["pedal_eletrico"] }),
    ).rejects.toBeInstanceOf(DevolucaoIncompletaError);
  });

  it("quita pagamento em dinheiro, encerra a OS e emite termo de garantia de 90 dias (RN06)", async () => {
    const linhaConferida = {
      ...linhaPronta,
      checklists_acessorios: {
        ...linhaPronta.checklists_acessorios,
        conferido_devolucao_em: "2026-11-29T15:00:00.000Z",
      },
    };
    const buscaOrdem = criarMockQuery({ data: linhaConferida, error: null });
    const insertPagamento = criarMockQuery({
      data: {
        id: "ab12cd34-0000-4000-8000-000000000001",
        ordem_servico_id: "os-1",
        metodo: "dinheiro",
        status: "aprovado",
        id_gateway_sandbox: null,
        valor: 60,
        data_pagamento: "2026-11-29T15:05:00.000Z",
      },
      error: null,
    });
    const updateOrdem = criarMockQuery({ data: null, error: null });
    const insertHistorico = criarMockQuery({
      data: {
        id: "hist-1",
        ordem_servico_id: "os-1",
        status_anterior: "pronta",
        status_novo: "entregue",
        observacao: "Quitada",
        responsavel: "balcao@costuraos.test",
        data_mudanca: "2026-11-29T15:05:00.000Z",
      },
      error: null,
    });

    let chamadasOs = 0;
    const from = vi.fn((tabela: string) => {
      if (tabela === "ordens_servico") {
        chamadasOs += 1;
        return chamadasOs === 1 ? buscaOrdem : updateOrdem;
      }
      if (tabela === "pagamentos") return insertPagamento;
      return insertHistorico;
    });

    const client = {
      from,
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { email: "balcao@costuraos.test" } }, error: null }),
      },
    } as unknown as SupabaseClient;

    const gateway = criarEntregaGatewaySupabase({
      getClient: () => client,
      agora: () => new Date("2026-11-29T15:05:00.000Z"),
    });

    const resultado = await gateway.confirmarPagamento({ ordemId: "os-1", metodo: "dinheiro" });
    expect(resultado.termoGarantia.diasGarantia).toBe(90);
    expect(resultado.termoGarantia.codigoTermo).toBe("GAR-2026-9001-AB12");
    expect(updateOrdem.update).toHaveBeenCalledWith({
      status: "entregue",
      data_conclusao: "2026-11-29T15:05:00.000Z",
    });
  });

  it("registra tentativa recusada no Sandbox e lança PagamentoRecusadoError", async () => {
    const linhaConferida = {
      ...linhaPronta,
      checklists_acessorios: {
        ...linhaPronta.checklists_acessorios,
        conferido_devolucao_em: "2026-11-29T15:00:00.000Z",
      },
    };
    const buscaOrdem = criarMockQuery({ data: linhaConferida, error: null });
    const pagQuery = criarMockQuery({ data: { id: "pag-1" }, error: null });
    const from = vi.fn((tabela: string) => (tabela === "ordens_servico" ? buscaOrdem : pagQuery));
    const client = { from } as unknown as SupabaseClient;
    const gateway = criarEntregaGatewaySupabase({ getClient: () => client });

    await expect(
      gateway.confirmarPagamento({
        ordemId: "os-1",
        metodo: "pix",
        idGatewaySandbox: "mp-sbx-pix-0001",
        simularRecusa: true,
      }),
    ).rejects.toBeInstanceOf(PagamentoRecusadoError);
  });
});
