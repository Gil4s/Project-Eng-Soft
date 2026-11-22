import { describe, expect, it } from "vitest";
import { criarOrdensEntregaDemonstracao } from "./entrega.demo";
import { DevolucaoIncompletaError, OrdemEntregaNaoEncontradaError } from "./entrega.gateway";
import { criarEntregaGatewayMemoria } from "./entrega.gateway.memoria";
import { extrairItensChecklistEntrada } from "./entrega.model";

describe("criarEntregaGatewayMemoria", () => {
  it("recusa confirmação quando faltam acessórios do checklist de entrada (RN01)", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const pronta = ordens.find((item) => item.numero_os === "OS-2026-9001")!;
    const gateway = criarEntregaGatewayMemoria({ ordens });

    await expect(
      gateway.confirmarDevolucao({
        ordemId: pronta.id,
        itensConferidos: ["pedal_eletrico"],
      }),
    ).rejects.toThrow(DevolucaoIncompletaError);

    expect(gateway.statusAtual(pronta.id)).toBe("pronta");
  });

  it("em OS pronta (reparada), registra conferido_devolucao_em e encaminha para pagamento/garantia sem encerrar", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const pronta = ordens.find((item) => item.numero_os === "OS-2026-9001")!;
    const agora = new Date("2026-11-22T15:00:00.000Z");
    const gateway = criarEntregaGatewayMemoria({ ordens, agora: () => agora });

    const chaves = extrairItensChecklistEntrada(pronta.checklist).map((item) => item.chave);
    const resultado = await gateway.confirmarDevolucao({
      ordemId: pronta.id,
      itensConferidos: chaves,
    });

    expect(resultado).toEqual({
      proximoPasso: "pagamento_e_garantia",
      ordemId: pronta.id,
      numeroOs: "OS-2026-9001",
      conferidoDevolucaoEm: "2026-11-22T15:00:00.000Z",
    });

    // Status permanece "pronta" até a liquidação financeira (CSU09/CSU10)
    expect(gateway.statusAtual(pronta.id)).toBe("pronta");
    expect(gateway.historicoRegistrado()).toHaveLength(0);

    const filaAtualizada = await gateway.listarOrdensParaEntrega();
    const atualizada = filaAtualizada.find((item) => item.id === pronta.id);
    expect(atualizada?.checklist.conferido_devolucao_em).toBe("2026-11-22T15:00:00.000Z");
  });

  it("em OS recusada, registra conferido_devolucao_em, encerra direto para Entregue e grava histórico sem cobrança/garantia", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const recusada = ordens.find((item) => item.numero_os === "OS-2026-9009")!;
    const agora = new Date("2026-11-22T16:30:00.000Z");
    const gateway = criarEntregaGatewayMemoria({
      ordens,
      responsavel: "João Balcão",
      agora: () => agora,
    });

    const chaves = extrairItensChecklistEntrada(recusada.checklist).map((item) => item.chave);
    const resultado = await gateway.confirmarDevolucao({
      ordemId: recusada.id,
      itensConferidos: chaves,
    });

    expect(resultado.proximoPasso).toBe("entregue_sem_cobranca");
    if (resultado.proximoPasso === "entregue_sem_cobranca") {
      expect(resultado.conferidoDevolucaoEm).toBe("2026-11-22T16:30:00.000Z");
      expect(resultado.historico.status_anterior).toBe("recusada");
      expect(resultado.historico.status_novo).toBe("entregue");
      expect(resultado.historico.responsavel).toBe("João Balcão");
    }

    expect(gateway.statusAtual(recusada.id)).toBe("entregue");
    expect(gateway.historicoRegistrado()).toHaveLength(1);

    const filaAtualizada = await gateway.listarOrdensParaEntrega();
    expect(filaAtualizada.some((item) => item.id === recusada.id)).toBe(false);

    // Tentar confirmar novamente lança erro de ordem não encontrada na fila
    await expect(
      gateway.confirmarDevolucao({ ordemId: recusada.id, itensConferidos: chaves }),
    ).rejects.toThrow(OrdemEntregaNaoEncontradaError);
  });
});
