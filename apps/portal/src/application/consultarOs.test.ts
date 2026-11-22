import { describe, expect, it, vi } from "vitest";
import {
  MENSAGEM_ERRO_GENERICA,
  consultarOsPublica,
  extrairNumeroOsDaUrl,
  formatarPrevisaoEntrega,
} from "./consultarOs";
import type { ExecutorRpcConsultaOS } from "@/infrastructure/supabase";

describe("consultarOsPublica", () => {
  it("valida campos obrigatórios e formato dos 4 dígitos sem chamar a RPC", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>();

    const vazio = await consultarOsPublica({ numeroOs: "   ", ultimos4: "" }, rpc);
    expect(vazio).toEqual({
      ok: false,
      tipo: "validacao",
      errosCampos: {
        numeroOs: "Informe o número da OS (ex.: OS-2026-0042).",
        ultimos4: "Informe os 4 últimos dígitos do celular.",
      },
    });

    const digitosInvalidos = await consultarOsPublica({ numeroOs: "OS-2026-9001", ultimos4: "12a4" }, rpc);
    expect(digitosInvalidos).toEqual({
      ok: false,
      tipo: "validacao",
      errosCampos: {
        ultimos4: "Informe os 4 últimos dígitos do celular.",
      },
    });

    expect(rpc).not.toHaveBeenCalled();
  });

  it("normaliza o número da OS para maiúsculas e retorna os dados quando a RPC encontra a OS", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [
        {
          numero_os: "OS-2026-9001",
          status: "pronta",
          marca: "Singer",
          modelo: "Facilita Pro 2968",
          laudo_tecnico: "Tensão regulada e testada.",
          previsao_entrega: "2026-11-22T19:00:00.000Z",
        },
      ],
      error: null,
    });

    const resultado = await consultarOsPublica({ numeroOs: "  os-2026-9001 ", ultimos4: "1234" }, rpc);

    expect(rpc).toHaveBeenCalledWith("OS-2026-9001", "1234");
    expect(resultado).toEqual({
      ok: true,
      dados: {
        numero_os: "OS-2026-9001",
        status: "pronta",
        marca: "Singer",
        modelo: "Facilita Pro 2968",
        laudo_tecnico: "Tensão regulada e testada.",
        previsao_entrega: "2026-11-22T19:00:00.000Z",
      },
    });
  });

  it("aceita laudo_tecnico e previsao_entrega nulos em OS recém-aberta", async () => {
    const rpc = vi.fn<ExecutorRpcConsultaOS>().mockResolvedValue({
      data: [
        {
          numero_os: "OS-2026-9004",
          status: "recebida",
          marca: "Siruba",
          modelo: "747F",
          laudo_tecnico: null,
          previsao_entrega: null,
        },
      ],
      error: null,
    });

    const resultado = await consultarOsPublica({ numeroOs: "OS-2026-9004", ultimos4: "8810" }, rpc);
    expect(resultado.ok).toBe(true);
    if (resultado.ok) {
      expect(resultado.dados.laudo_tecnico).toBeNull();
      expect(resultado.dados.previsao_entrega).toBeNull();
    }
  });

  it("retorna sempre a mesma mensagem genérica para combinação inválida, rate limit, erro do banco ou exceção (RNF04)", async () => {
    const cenarios: ExecutorRpcConsultaOS[] = [
      async () => ({ data: [], error: null }),
      async () => ({ data: null, error: null }),
      async () => ({ data: null, error: { message: "Too Many Requests (429)" } }),
      async () => ({ data: null, error: { message: "Failed to fetch" } }),
      async () => {
        throw new Error("Supabase não configurado");
      },
      async () => ({
        data: [
          {
            numero_os: "OS-2026-9001",
            status: "status_desconhecido",
            marca: "Singer",
            modelo: "2968",
            laudo_tecnico: null,
            previsao_entrega: null,
          },
        ],
        error: null,
      }),
    ];

    for (const rpc of cenarios) {
      const resultado = await consultarOsPublica({ numeroOs: "OS-2026-9001", ultimos4: "9999" }, rpc);
      expect(resultado).toEqual({
        ok: false,
        tipo: "consulta",
        mensagem: MENSAGEM_ERRO_GENERICA,
      });
    }
  });
});

describe("extrairNumeroOsDaUrl", () => {
  it("extrai e normaliza o parâmetro ?os= da URL", () => {
    expect(extrairNumeroOsDaUrl("?os=os-2026-9001")).toBe("OS-2026-9001");
    expect(extrairNumeroOsDaUrl("?numero_os=%20os-2026-0042%20")).toBe("OS-2026-0042");
    expect(extrairNumeroOsDaUrl("")).toBe("");
  });
});

describe("formatarPrevisaoEntrega", () => {
  it("retorna null para datas ausentes ou inválidas e formata datas ISO válidas", () => {
    expect(formatarPrevisaoEntrega(null)).toBeNull();
    expect(formatarPrevisaoEntrega("data-invalida")).toBeNull();
    const formatada = formatarPrevisaoEntrega("2026-11-22T19:00:00.000Z");
    expect(formatada).toContain("2026");
  });
});
