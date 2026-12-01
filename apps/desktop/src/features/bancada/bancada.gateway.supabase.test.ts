import type { SupabaseClient } from "@costuraos/shared";
import { describe, expect, it, vi } from "vitest";
import { TransicaoNaoPermitidaError } from "./bancada.gateway";
import { criarBancadaGatewaySupabase } from "./bancada.gateway.supabase";

function criarMockQuery(resultado: unknown) {
  const query = {
    select: vi.fn().mockReturnThis(),
    or: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(resultado),
    single: vi.fn().mockResolvedValue(resultado),
    then: (resolve: (val: unknown) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(resultado).then(resolve, reject),
  };
  return query;
}

describe("bancada.gateway.supabase", () => {
  it("lista ordens resolvendo cliente e máquina com tipos numéricos corretos", async () => {
    const query = criarMockQuery({
      data: [
        {
          id: "os-1",
          numero_os: "OS-2026-9001",
          status: "em_bancada",
          classificacao_tempo: "rapido_40min",
          duracao_prevista_min: "40",
          previsao_entrega: "2026-11-30T16:00:00.000Z",
          clientes: { nome: "Maria do Carmo" },
          servicos: { nome: "Regulagem" },
          valor_total: "125.50",
          equipamentos: { marca: "Singer", modelo: "Facilita Pro" },
        },
      ],
      error: null,
    });

    const client = { from: vi.fn(() => query) } as unknown as SupabaseClient;
    const gateway = criarBancadaGatewaySupabase({ getClient: () => client });

    const ordens = await gateway.listarOrdens();
    expect(ordens).toEqual([
      {
        id: "os-1",
        numero_os: "OS-2026-9001",
        status: "em_bancada",
        classificacao_tempo: "rapido_40min",
        duracao_prevista_min: 40,
        previsao_entrega: "2026-11-30T16:00:00.000Z",
        cliente_nome: "Maria do Carmo",
        servico_nome: "Regulagem",
        valor_total: 125.5,
        maquina: "Singer Facilita Pro",
      },
    ]);
  });

  it("consulta lotacao_oficina e ocupacao_bancada pelas RPCs do banco", async () => {
    const rpc = vi.fn((fn: string) => {
      if (fn === "lotacao_oficina") {
        return Promise.resolve({
          data: [{ maquinas_na_oficina: 8, limite_maquinas: 8, acima_do_limite: true }],
          error: null,
        });
      }
      return Promise.resolve({
        data: [
          {
            dia: "2026-11-29",
            funciona: true,
            os_agendadas: 3,
            minutos_ocupados: 360,
            capacidade_min: 480,
            minutos_livres: 120,
            lotado: false,
          },
        ],
        error: null,
      });
    });

    const client = { rpc } as unknown as SupabaseClient;
    const gateway = criarBancadaGatewaySupabase({ getClient: () => client });

    const capacidade = await gateway.obterCapacidade();
    expect(rpc).toHaveBeenCalledWith("lotacao_oficina");
    expect(rpc).toHaveBeenCalledWith("ocupacao_bancada", { p_dias: 1 });
    expect(capacidade.lotacao.acima_do_limite).toBe(true);
    expect(capacidade.hoje.minutos_livres).toBe(120);
  });

  it("bloqueia transição inválida (RN03) antes de gravar no banco", async () => {
    const query = criarMockQuery({
      data: { id: "os-1", numero_os: "OS-2026-9001", status: "recebida", data_conclusao: null },
      error: null,
    });
    const client = { from: vi.fn(() => query) } as unknown as SupabaseClient;
    const gateway = criarBancadaGatewaySupabase({ getClient: () => client });

    await expect(gateway.moverOrdem({ ordemId: "os-1", novoStatus: "pronta" })).rejects.toBeInstanceOf(
      TransicaoNaoPermitidaError,
    );
    expect(query.update).not.toHaveBeenCalled();
  });

  it("atualiza status e registra histórico com e-mail do responsável autenticado", async () => {
    const buscaQuery = criarMockQuery({
      data: { id: "os-1", numero_os: "OS-2026-9001", status: "recebida", data_conclusao: null },
      error: null,
    });
    const updateQuery = criarMockQuery({ data: null, error: null });
    const historicoEsperado = {
      id: "hist-1",
      ordem_servico_id: "os-1",
      status_anterior: "recebida",
      status_novo: "diagnostico",
      observacao: "Iniciado",
      responsavel: "balcao@costuraos.test",
      data_mudanca: "2026-11-29T12:00:00.000Z",
    };
    const historicoQuery = criarMockQuery({ data: historicoEsperado, error: null });

    let chamadaOrdens = 0;
    const checklistQuery = criarMockQuery({
      data: { id: "chk-1", conferido_entrada_em: "2026-11-29T10:00:00.000Z" },
      error: null,
    });
    const from = vi.fn((tabela: string) => {
      if (tabela === "ordens_servico") {
        chamadaOrdens += 1;
        return chamadaOrdens === 1 ? buscaQuery : updateQuery;
      }
      if (tabela === "checklists_acessorios") {
        return checklistQuery;
      }
      return historicoQuery;
    });

    const client = {
      from,
      auth: {
        getUser: vi
          .fn()
          .mockResolvedValue({ data: { user: { email: "balcao@costuraos.test" } }, error: null }),
      },
    } as unknown as SupabaseClient;

    const gateway = criarBancadaGatewaySupabase({
      getClient: () => client,
      agora: () => new Date("2026-11-29T12:00:00.000Z"),
    });

    const registro = await gateway.moverOrdem({
      ordemId: "os-1",
      novoStatus: "diagnostico",
      observacao: "Iniciado",
    });

    expect(registro).toEqual(historicoEsperado);
    expect(updateQuery.update).toHaveBeenCalledWith({ status: "diagnostico" });
    expect(historicoQuery.insert).toHaveBeenCalledWith(
      expect.objectContaining({
        ordem_servico_id: "os-1",
        status_anterior: "recebida",
        status_novo: "diagnostico",
        responsavel: "balcao@costuraos.test",
      }),
    );
  });
});
