import { STATUS_OS } from "@costuraos/shared";
import { describe, expect, it } from "vitest";
import { transicoesPermitidas } from "@/application/statusTransitions";
import {
  agruparPorColunaSimplificada,
  agruparPorStatus,
  avaliarCapacidade,
  COLUNAS_BANCADA_SIMPLIFICADA,
  destinoDoArraste,
  estaAtrasada,
  formatarMinutos,
  motivoSemDestino,
  precisaIniciarDiagnosticoParaOrcamento,
  type CapacidadeBancada,
  type OrdemNaBancada,
} from "./bancada.model";

function ordem(parcial: Partial<OrdemNaBancada> & Pick<OrdemNaBancada, "id">): OrdemNaBancada {
  return {
    numero_os: `OS-2026-${parcial.id}`,
    status: "recebida",
    classificacao_tempo: "rapido_40min",
    duracao_prevista_min: 40,
    previsao_entrega: null,
    cliente_nome: "Cliente",
    maquina: "Máquina",
    ...parcial,
  };
}

function capacidade(parcial: {
  maquinas?: number;
  limite?: number;
  minutos?: number;
  capacidadeMin?: number;
  funciona?: boolean;
}): CapacidadeBancada {
  const { maquinas = 3, limite = 8, minutos = 60, capacidadeMin = 480, funciona = true } = parcial;
  return {
    lotacao: { maquinas_na_oficina: maquinas, limite_maquinas: limite, acima_do_limite: maquinas >= limite },
    hoje: {
      dia: "2026-11-21",
      funciona,
      os_agendadas: 1,
      minutos_ocupados: minutos,
      capacidade_min: capacidadeMin,
      minutos_livres: Math.max(capacidadeMin - minutos, 0),
      lotado: minutos >= capacidadeMin,
    },
  };
}

describe("agruparPorStatus", () => {
  it("cria uma coluna para cada status, mesmo vazia", () => {
    const grupos = agruparPorStatus([]);
    expect(Object.keys(grupos)).toEqual([...STATUS_OS]);
    for (const status of STATUS_OS) {
      expect(grupos[status]).toEqual([]);
    }
  });

  it("ordena cada coluna pela previsão de entrega, com as sem previsão no fim", () => {
    const grupos = agruparPorStatus([
      ordem({ id: "c", status: "em_bancada", previsao_entrega: null }),
      ordem({ id: "b", status: "em_bancada", previsao_entrega: "2026-11-23T17:00:00Z" }),
      ordem({ id: "a", status: "em_bancada", previsao_entrega: "2026-11-22T17:00:00Z" }),
      ordem({ id: "d", status: "pronta" }),
    ]);

    expect(grupos.em_bancada.map((o) => o.id)).toEqual(["a", "b", "c"]);
    expect(grupos.pronta.map((o) => o.id)).toEqual(["d"]);
  });
});

describe("estaAtrasada", () => {
  const agora = new Date("2026-11-21T12:00:00Z");
  const vencida = "2026-11-20T17:00:00Z";

  it("marca a OS com previsão vencida", () => {
    expect(estaAtrasada(ordem({ id: "1", status: "em_bancada", previsao_entrega: vencida }), agora)).toBe(
      true,
    );
  });

  it("não marca Aguardando Peça, porque o relógio de prazo para (RN04)", () => {
    expect(
      estaAtrasada(ordem({ id: "1", status: "aguardando_peca", previsao_entrega: vencida }), agora),
    ).toBe(false);
  });

  it("não marca OS pronta nem sem previsão", () => {
    expect(estaAtrasada(ordem({ id: "1", status: "pronta", previsao_entrega: vencida }), agora)).toBe(false);
    expect(estaAtrasada(ordem({ id: "2", status: "em_bancada" }), agora)).toBe(false);
  });
});

describe("avaliarCapacidade (RN05)", () => {
  it("não avisa abaixo dos dois limites", () => {
    expect(avaliarCapacidade(capacidade({ maquinas: 7, minutos: 400 }))).toEqual({
      ativo: false,
      motivos: [],
    });
  });

  it("avisa quando as máquinas na oficina chegam ao limite", () => {
    const aviso = avaliarCapacidade(capacidade({ maquinas: 8 }));
    expect(aviso.ativo).toBe(true);
    expect(aviso.motivos).toEqual(["A oficina está com 8 de 8 máquinas."]);
  });

  it("avisa quando o tempo de bancada do dia está tomado", () => {
    const aviso = avaliarCapacidade(capacidade({ minutos: 520 }));
    expect(aviso.motivos).toEqual(["O tempo de bancada de hoje está tomado: 8 h 40 min de 8 h."]);
  });

  it("não avisa pelo tempo em dia que a oficina não abre", () => {
    expect(avaliarCapacidade(capacidade({ minutos: 520, funciona: false })).ativo).toBe(false);
  });

  it("junta os dois motivos quando os dois limites são atingidos", () => {
    expect(avaliarCapacidade(capacidade({ maquinas: 9, minutos: 480 })).motivos).toHaveLength(2);
  });
});

describe("formatarMinutos", () => {
  it("formata minutos e horas", () => {
    expect(formatarMinutos(40)).toBe("40 min");
    expect(formatarMinutos(240)).toBe("4 h");
    expect(formatarMinutos(270)).toBe("4 h 30 min");
  });
});

describe("agruparPorColunaSimplificada", () => {
  it("agrupa os 8 status internos em 4 colunas ativas e separa finalizadas", () => {
    const resultado = agruparPorColunaSimplificada([
      ordem({ id: "1", status: "recebida", previsao_entrega: "2026-12-03T17:00:00Z" }),
      ordem({ id: "2", status: "diagnostico", previsao_entrega: "2026-12-01T17:00:00Z" }),
      ordem({ id: "3", status: "aguardando_aprovacao", previsao_entrega: "2026-12-02T17:00:00Z" }),
      ordem({ id: "4", status: "em_bancada" }),
      ordem({ id: "5", status: "aguardando_peca" }),
      ordem({ id: "6", status: "pronta" }),
      ordem({ id: "7", status: "entregue" }),
      ordem({ id: "8", status: "recusada" }),
    ]);

    expect(Object.keys(resultado.ativas)).toEqual([...COLUNAS_BANCADA_SIMPLIFICADA]);
    expect(resultado.ativas.entrada_orcamento.map((o) => o.id)).toEqual(["2", "3", "1"]);
    expect(resultado.ativas.em_conserto.map((o) => o.id)).toEqual(["4"]);
    expect(resultado.ativas.aguardando_peca.map((o) => o.id)).toEqual(["5"]);
    expect(resultado.ativas.pronta.map((o) => o.id)).toEqual(["6"]);
    expect(resultado.finalizadas.map((o) => o.id)).toEqual(["7", "8"]);
  });

  it("indica quando é preciso iniciar diagnóstico automaticamente ao abrir orçamento", () => {
    expect(precisaIniciarDiagnosticoParaOrcamento("recebida")).toBe(true);
    expect(precisaIniciarDiagnosticoParaOrcamento("diagnostico")).toBe(false);
    expect(precisaIniciarDiagnosticoParaOrcamento("aguardando_aprovacao")).toBe(false);
  });
});

describe("arraste na bancada", () => {
  it("só aceita soltar onde a transição é permitida (todos os status e colunas)", () => {
    const validos = STATUS_OS.flatMap((status) =>
      COLUNAS_BANCADA_SIMPLIFICADA.flatMap((coluna) => {
        const destino = destinoDoArraste(coluna, transicoesPermitidas(status));
        return destino ? [`${status} > ${coluna} = ${destino}`] : [];
      }),
    );

    expect(validos.sort()).toEqual([
      "aguardando_aprovacao > em_conserto = em_bancada",
      "aguardando_peca > em_conserto = em_bancada",
      "em_bancada > aguardando_peca = aguardando_peca",
      "em_bancada > pronta = pronta",
    ]);
  });

  it("explica por que o cartão não pode ser solto", () => {
    expect(motivoSemDestino("recebida")).toContain("orçamento");
    expect(motivoSemDestino("pronta")).toContain("entrega");
  });
});
