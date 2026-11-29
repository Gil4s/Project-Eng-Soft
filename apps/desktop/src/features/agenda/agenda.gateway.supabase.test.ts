import type { SupabaseClient } from "@costuraos/shared";
import { describe, expect, it, vi } from "vitest";
import { criarAgendaGatewaySupabase } from "./agenda.gateway.supabase";

function criarMockSupabase() {
  const rpc = vi.fn(async (nome: string) => {
    if (nome === "lotacao_oficina") {
      return {
        data: [{ maquinas_na_oficina: 5, limite_maquinas: 8, acima_do_limite: false }],
        error: null,
      };
    }
    return {
      data: [
        {
          dia: "2026-11-01",
          funciona: false,
          os_agendadas: 0,
          minutos_ocupados: 0,
          capacidade_min: 0,
          minutos_livres: 0,
          lotado: false,
        },
        {
          dia: "2026-11-02",
          funciona: true,
          os_agendadas: 2,
          minutos_ocupados: 280,
          capacidade_min: 480,
          minutos_livres: 200,
          lotado: false,
        },
      ],
      error: null,
    };
  });

  const order = vi.fn(async () => ({
    data: [
      {
        id: "os-1",
        numero_os: "OS-2026-0010",
        status: "pronta",
        classificacao_tempo: "rapido_40min",
        duracao_prevista_min: 40,
        previsao_entrega: "2026-11-02T14:00:00Z",
        clientes: { nome: "Maria Silva" },
        equipamentos: { marca: "Singer", modelo: "2250" },
        servicos: { nome: "Regulagem" },
      },
    ],
    error: null,
  }));

  const inFilter = vi.fn(() => ({ order }));
  const select = vi.fn(() => ({ in: inFilter }));
  const from = vi.fn(() => ({ select }));

  return {
    client: { rpc, from } as unknown as SupabaseClient,
    rpc,
    inFilter,
  };
}

describe("criarAgendaGatewaySupabase", () => {
  it("passa p_inicio e p_dias na consulta mensal e inclui status pronta nas ordens ativas", async () => {
    const mock = criarMockSupabase();
    const gateway = criarAgendaGatewaySupabase({ getClient: () => mock.client });

    const dados = await gateway.carregarAgenda({ inicio: "2026-11-01", dias: 35 });

    expect(mock.rpc).toHaveBeenCalledWith("ocupacao_bancada", {
      p_inicio: "2026-11-01",
      p_dias: 35,
    });
    expect(mock.inFilter).toHaveBeenCalledWith(
      "status",
      expect.arrayContaining(["recebida", "em_bancada", "aguardando_peca", "pronta"]),
    );
    expect(dados.lotacao.maquinas_na_oficina).toBe(5);
    expect(dados.dias).toHaveLength(2);
    expect(dados.ordens[0]?.numero_os).toBe("OS-2026-0010");
  });

  it("mantém compatibilidade com chamada legada por número de dias e limita ao teto de 90", async () => {
    const mock = criarMockSupabase();
    const gateway = criarAgendaGatewaySupabase({ getClient: () => mock.client });

    await gateway.carregarAgenda(120);

    expect(mock.rpc).toHaveBeenCalledWith("ocupacao_bancada", { p_dias: 90 });
  });
});
