import { describe, expect, it } from "vitest";
import { criarOrdensEntregaDemonstracao } from "./entrega.demo";
import {
  DevolucaoIncompletaError,
  DevolucaoNaoConferidaError,
  OrdemEntregaNaoEncontradaError,
  PagamentoNaoPermitidoError,
  PagamentoRecusadoError,
} from "./entrega.gateway";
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

  it("bloqueia pagamento antes da conferência de devolução e em OS recusada", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const pronta = ordens.find((item) => item.numero_os === "OS-2026-9001")!;
    const recusada = ordens.find((item) => item.numero_os === "OS-2026-9009")!;
    const gateway = criarEntregaGatewayMemoria({ ordens });

    await expect(gateway.confirmarPagamento({ ordemId: pronta.id, metodo: "dinheiro" })).rejects.toThrow(
      DevolucaoNaoConferidaError,
    );

    await expect(gateway.iniciarPagamentoSandbox({ ordemId: recusada.id, metodo: "pix" })).rejects.toThrow(
      PagamentoNaoPermitidoError,
    );
  });

  it("em OS pronta, confirma devolução, gera PIX Sandbox, quita via webhook, emite garantia de 90 dias e marca Entregue", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const pronta = ordens.find((item) => item.numero_os === "OS-2026-9001")!;
    const agora = new Date("2026-11-22T15:00:00.000Z");
    const gateway = criarEntregaGatewayMemoria({
      ordens,
      responsavel: "João Balcão",
      agora: () => agora,
    });

    const chaves = extrairItensChecklistEntrada(pronta.checklist).map((item) => item.chave);
    const devolucao = await gateway.confirmarDevolucao({
      ordemId: pronta.id,
      itensConferidos: chaves,
    });

    expect(devolucao).toEqual({
      proximoPasso: "pagamento_e_garantia",
      ordemId: pronta.id,
      numeroOs: "OS-2026-9001",
      conferidoDevolucaoEm: "2026-11-22T15:00:00.000Z",
    });
    expect(gateway.statusAtual(pronta.id)).toBe("pronta");

    // Inicia cobrança PIX Sandbox (RN08)
    const cobranca = await gateway.iniciarPagamentoSandbox({
      ordemId: pronta.id,
      metodo: "pix",
    });
    expect(cobranca.codigoPixCopiaCola).toContain("br.gov.bcb.pix");
    expect(cobranca.idGatewaySandbox).toMatch(/^mp-sbx-pix-/);

    // Simula confirmação do webhook Sandbox (CSU09 + CSU10)
    const quitacao = await gateway.confirmarPagamento({
      ordemId: pronta.id,
      metodo: "pix",
      idGatewaySandbox: cobranca.idGatewaySandbox,
    });

    expect(quitacao.pagamento.status).toBe("aprovado");
    expect(quitacao.pagamento.id_gateway_sandbox).toBe(cobranca.idGatewaySandbox);
    expect(quitacao.termoGarantia.diasGarantia).toBe(90);
    expect(quitacao.termoGarantia.dataValidadeGarantia).toBe("2027-02-20T15:00:00.000Z");
    expect(quitacao.termoGarantia.itensCobertos).toHaveLength(1);
    expect(quitacao.historico.status_anterior).toBe("pronta");
    expect(quitacao.historico.status_novo).toBe("entregue");

    expect(gateway.statusAtual(pronta.id)).toBe("entregue");
    const filaAtualizada = await gateway.listarOrdensParaEntrega();
    expect(filaAtualizada.some((item) => item.id === pronta.id)).toBe(false);
  });

  it("permite simular recusa no Sandbox mantendo a OS em pronta e concluir depois em dinheiro", async () => {
    const ordens = criarOrdensEntregaDemonstracao();
    const pronta = ordens.find((item) => item.numero_os === "OS-2026-9010")!;
    const gateway = criarEntregaGatewayMemoria({
      ordens,
      agora: () => new Date("2026-11-22T16:00:00.000Z"),
    });

    const chaves = extrairItensChecklistEntrada(pronta.checklist).map((item) => item.chave);
    await gateway.confirmarDevolucao({ ordemId: pronta.id, itensConferidos: chaves });

    const cobranca = await gateway.iniciarPagamentoSandbox({
      ordemId: pronta.id,
      metodo: "cartao_credito",
    });

    await expect(
      gateway.confirmarPagamento({
        ordemId: pronta.id,
        metodo: "cartao_credito",
        idGatewaySandbox: cobranca.idGatewaySandbox,
        simularRecusa: true,
      }),
    ).rejects.toThrow(PagamentoRecusadoError);

    expect(gateway.statusAtual(pronta.id)).toBe("pronta");
    expect(gateway.pagamentosRegistrados().some((pag) => pag.status === "recusado")).toBe(true);

    const quitacao = await gateway.confirmarPagamento({
      ordemId: pronta.id,
      metodo: "dinheiro",
    });

    expect(quitacao.pagamento.metodo).toBe("dinheiro");
    expect(quitacao.pagamento.id_gateway_sandbox).toBeNull();
    expect(quitacao.pagamento.valor).toBe(300);
    expect(gateway.statusAtual(pronta.id)).toBe("entregue");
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
    expect(gateway.pagamentosRegistrados()).toHaveLength(0);

    await expect(
      gateway.confirmarDevolucao({ ordemId: recusada.id, itensConferidos: chaves }),
    ).rejects.toThrow(OrdemEntregaNaoEncontradaError);
  });
});
