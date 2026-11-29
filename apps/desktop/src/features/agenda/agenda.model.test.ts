import type { OcupacaoBancadaDia } from "@costuraos/shared";
import { describe, expect, it } from "vitest";
import type { OrdemNaAgenda } from "./agenda.gateway";
import {
  calcularCargaFilaMinutos,
  calcularIntervaloGradeMensal,
  calcularNivelCalorDia,
  gerarGradeMensal,
  listarEntregasAtrasadas,
  selecionarProximasEntregas,
} from "./agenda.model";

function ordem(parcial: Partial<OrdemNaAgenda> & Pick<OrdemNaAgenda, "id">): OrdemNaAgenda {
  return {
    numero_os: `OS-2026-${parcial.id}`,
    status: "em_bancada",
    classificacao_tempo: "rapido_40min",
    duracao_prevista_min: 40,
    previsao_entrega: "2026-12-01T14:00:00",
    cliente_nome: `Cliente ${parcial.id}`,
    maquina: "Singer 2250",
    servico_nome: "Regulagem",
    ...parcial,
  };
}

function diaOcupacao(
  dia: string,
  parcial: Partial<Omit<OcupacaoBancadaDia, "dia">> = {},
): OcupacaoBancadaDia {
  return {
    dia,
    funciona: true,
    os_agendadas: 0,
    minutos_ocupados: 0,
    capacidade_min: 480,
    minutos_livres: 480,
    lotado: false,
    ...parcial,
  };
}

describe("calcularIntervaloGradeMensal", () => {
  it("retorna semanas completas de domingo a sábado cobrindo novembro/2026", () => {
    // 01/11/2026 é domingo e 30/11/2026 é segunda -> fecha no sábado 05/12/2026 (35 dias / 5 semanas)
    expect(calcularIntervaloGradeMensal(2026, 11)).toEqual({
      inicio: "2026-11-01",
      dias: 35,
      semanas: 5,
    });
  });

  it("recua até o domingo anterior quando o mês não começa no domingo (dezembro/2026)", () => {
    // 01/12/2026 é terça -> começa no domingo 29/11/2026 e termina no sábado 02/01/2027 (35 dias)
    expect(calcularIntervaloGradeMensal(2026, 12)).toEqual({
      inicio: "2026-11-29",
      dias: 35,
      semanas: 5,
    });
  });
});

describe("calcularNivelCalorDia", () => {
  it("classifica a intensidade de calor progressivamente conforme pedidos e ocupação", () => {
    expect(calcularNivelCalorDia(diaOcupacao("2026-11-29", { funciona: false }), 0)).toBe("fechada");
    expect(calcularNivelCalorDia(diaOcupacao("2026-11-30"), 0)).toBe("livre");
    expect(
      calcularNivelCalorDia(diaOcupacao("2026-11-30", { os_agendadas: 1, minutos_ocupados: 40 }), 1),
    ).toBe("baixo");
    expect(
      calcularNivelCalorDia(diaOcupacao("2026-11-30", { os_agendadas: 2, minutos_ocupados: 180 }), 2),
    ).toBe("medio");
    expect(
      calcularNivelCalorDia(diaOcupacao("2026-11-30", { os_agendadas: 4, minutos_ocupados: 320 }), 4),
    ).toBe("alto");
    expect(
      calcularNivelCalorDia(
        diaOcupacao("2026-11-30", { os_agendadas: 5, minutos_ocupados: 480, lotado: true }),
        5,
      ),
    ).toBe("critico");
  });
});

describe("gerarGradeMensal", () => {
  it("preenche cada dia com ocupação, nível de calor, flag de hoje e ordens ordenadas", () => {
    const agora = new Date(2026, 10, 30, 9, 0, 0); // 30/11/2026 local
    const grade = gerarGradeMensal(
      2026,
      11,
      [
        diaOcupacao("2026-11-29", { funciona: false }),
        diaOcupacao("2026-11-30", { os_agendadas: 2, minutos_ocupados: 280, minutos_livres: 200 }),
      ],
      [
        ordem({ id: "b", previsao_entrega: "2026-11-30T16:00:00" }),
        ordem({ id: "a", previsao_entrega: "2026-11-30T10:00:00" }),
      ],
      agora,
    );

    expect(grade).toHaveLength(35);

    const domingo = grade.find((d) => d.diaIso === "2026-11-29");
    expect(domingo?.nivelCalor).toBe("fechada");
    expect(domingo?.funciona).toBe(false);

    const segunda = grade.find((d) => d.diaIso === "2026-11-30");
    expect(segunda?.eHoje).toBe(true);
    expect(segunda?.pertenceAoMes).toBe(true);
    expect(segunda?.nivelCalor).toBe("medio");
    expect(segunda?.ordens.map((o) => o.id)).toEqual(["a", "b"]);

    const diaProximoMes = grade.find((d) => d.diaIso === "2026-12-01");
    expect(diaProximoMes?.pertenceAoMes).toBe(false);
  });
});

describe("selecionarProximasEntregas", () => {
  const agora = new Date(2026, 10, 29, 15, 0, 0); // 29/11/2026 15:00 local

  it("retorna as 3 próximas entregas ativas a partir de hoje e recoloca nova entrega anterior na frente", () => {
    const base: OrdemNaAgenda[] = [
      ordem({ id: "passada", previsao_entrega: "2026-11-28T17:00:00" }),
      ordem({ id: "entregue", status: "entregue", previsao_entrega: "2026-11-29T18:00:00" }),
      ordem({ id: "recusada", status: "recusada", previsao_entrega: "2026-11-29T19:00:00" }),
      ordem({ id: "sem-data", previsao_entrega: null }),
      ordem({ id: "3", previsao_entrega: "2026-12-03T14:00:00" }),
      ordem({ id: "1", previsao_entrega: "2026-11-30T10:00:00" }),
      ordem({ id: "2", status: "pronta", previsao_entrega: "2026-12-01T14:00:00" }),
      ordem({ id: "4", previsao_entrega: "2026-12-05T14:00:00" }),
    ];

    expect(selecionarProximasEntregas(base, agora, 3).map((o) => o.id)).toEqual(["1", "2", "3"]);

    // Ao cadastrar uma nova entrega anterior às 3 atuais, ela assume automaticamente o 1º lugar da fila.
    const comNovaUrgente = [...base, ordem({ id: "urgente-hoje", previsao_entrega: "2026-11-29T17:00:00" })];
    expect(selecionarProximasEntregas(comNovaUrgente, agora, 3).map((o) => o.id)).toEqual([
      "urgente-hoje",
      "1",
      "2",
    ]);
  });
});

describe("listarEntregasAtrasadas e calcularCargaFilaMinutos", () => {
  const agora = new Date(2026, 10, 29, 15, 0, 0);

  it("lista apenas ordens vencidas antes de hoje respeitando pausa de prazo (RN04)", () => {
    const ordens: OrdemNaAgenda[] = [
      ordem({ id: "atrasada", status: "em_bancada", previsao_entrega: "2026-11-27T14:00:00" }),
      ordem({ id: "peca", status: "aguardando_peca", previsao_entrega: "2026-11-26T14:00:00" }),
      ordem({ id: "pronta", status: "pronta", previsao_entrega: "2026-11-25T14:00:00" }),
      ordem({ id: "hoje", status: "em_bancada", previsao_entrega: "2026-11-29T17:00:00" }),
    ];

    expect(listarEntregasAtrasadas(ordens, agora).map((o) => o.id)).toEqual(["atrasada"]);
  });

  it("soma carga apenas das ordens que ocupam bancada (exclui pronta)", () => {
    const ordens: OrdemNaAgenda[] = [
      ordem({ id: "1", status: "em_bancada", duracao_prevista_min: 180 }),
      ordem({ id: "2", status: "recebida", duracao_prevista_min: 40 }),
      ordem({ id: "3", status: "pronta", duracao_prevista_min: 240 }),
    ];

    expect(calcularCargaFilaMinutos(ordens)).toBe(220);
  });
});
