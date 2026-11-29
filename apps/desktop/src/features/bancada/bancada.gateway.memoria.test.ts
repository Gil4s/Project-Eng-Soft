import { describe, expect, it } from "vitest";
import { TransicaoNaoPermitidaError } from "./bancada.gateway";
import { criarBancadaGatewayMemoria } from "./bancada.gateway.memoria";
import type { OrdemNaBancada } from "./bancada.model";

const AGORA = new Date(2026, 10, 21, 10, 0, 0);
const HOJE_17H = new Date(2026, 10, 21, 17, 0, 0).toISOString();

function ordem(id: string, parcial: Partial<OrdemNaBancada> = {}): OrdemNaBancada {
  return {
    id,
    numero_os: `OS-2026-${id}`,
    status: "recebida",
    classificacao_tempo: "complexo_4h",
    duracao_prevista_min: 240,
    previsao_entrega: HOJE_17H,
    cliente_nome: "Cliente",
    maquina: "Máquina",
    ...parcial,
  };
}

describe("gateway da bancada em memória", () => {
  it("move para um status permitido e grava o histórico com o responsável", async () => {
    const gateway = criarBancadaGatewayMemoria({
      ordens: [ordem("1", { status: "em_bancada" })],
      responsavel: "Seu Raimundo",
      agora: () => AGORA,
    });

    const registro = await gateway.moverOrdem({ ordemId: "1", novoStatus: "pronta" });

    expect(registro).toMatchObject({
      ordem_servico_id: "1",
      status_anterior: "em_bancada",
      status_novo: "pronta",
      responsavel: "Seu Raimundo",
      observacao: null,
      data_mudanca: AGORA.toISOString(),
    });
    expect(gateway.historico()).toHaveLength(1);
    expect((await gateway.listarOrdens())[0]?.status).toBe("pronta");
  });

  it("recusa Em Bancada sem passar pela aprovação do orçamento (RN03)", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "diagnostico" })] });

    await expect(gateway.moverOrdem({ ordemId: "1", novoStatus: "em_bancada" })).rejects.toBeInstanceOf(
      TransicaoNaoPermitidaError,
    );
    expect(gateway.historico()).toHaveLength(0);
    expect((await gateway.listarOrdens())[0]?.status).toBe("diagnostico");
  });

  it("deixa a OS ir para Aguardando Peça e voltar para Em Bancada (RN04)", async () => {
    const gateway = criarBancadaGatewayMemoria({ ordens: [ordem("1", { status: "em_bancada" })] });

    await gateway.moverOrdem({ ordemId: "1", novoStatus: "aguardando_peca" });
    await gateway.moverOrdem({ ordemId: "1", novoStatus: "em_bancada" });

    expect(gateway.historico().map((h) => h.status_novo)).toEqual(["aguardando_peca", "em_bancada"]);
  });

  it("calcula a lotação como lotacao_oficina(): sem as entregues e as recusadas", async () => {
    const gateway = criarBancadaGatewayMemoria({
      ordens: [
        ordem("1", { status: "pronta" }),
        ordem("2", { status: "em_bancada" }),
        ordem("3", { status: "entregue" }),
        ordem("4", { status: "recusada" }),
      ],
      limiteMaquinas: 2,
      agora: () => AGORA,
    });

    const { lotacao } = await gateway.obterCapacidade();

    expect(lotacao).toEqual({ maquinas_na_oficina: 2, limite_maquinas: 2, acima_do_limite: true });
  });

  it("soma no dia só as OS que ainda vão para a bancada", async () => {
    const gateway = criarBancadaGatewayMemoria({
      ordens: [
        ordem("1", { status: "recebida", duracao_prevista_min: 240 }),
        ordem("2", { status: "em_bancada", duracao_prevista_min: 240 }),
        ordem("3", { status: "pronta", duracao_prevista_min: 40 }),
        ordem("4", { status: "recebida", previsao_entrega: new Date(2026, 10, 22, 17).toISOString() }),
      ],
      capacidadeDiariaMin: 480,
      agora: () => AGORA,
    });

    const { hoje } = await gateway.obterCapacidade();

    expect(hoje).toMatchObject({ dia: "2026-11-21", os_agendadas: 2, minutos_ocupados: 480, lotado: true });
  });
});
