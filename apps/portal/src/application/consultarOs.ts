import { STATUS_OS, type StatusOS } from "@costuraos/shared";
import { z } from "zod";
import { executarConsultaOsRpc, type ExecutorRpcConsultaOS } from "@/infrastructure/supabase";

// Mensagem única para erro de combinação, excesso de tentativas ou falha na consulta (RNF04).
export const MENSAGEM_ERRO_GENERICA =
  "Não foi possível consultar esta OS no momento. Confira o número da OS e os 4 últimos dígitos do celular e tente novamente.";

export interface ConsultaOSPublica {
  numero_os: string;
  status: StatusOS;
  marca: string;
  modelo: string;
  laudo_tecnico: string | null;
  previsao_entrega: string | null;
}

export interface EntradaConsultaOS {
  numeroOs: string;
  ultimos4: string;
}

export interface ErrosCamposConsultaOS {
  numeroOs?: string;
  ultimos4?: string;
}

export type ResultadoConsultaOS =
  | { ok: true; dados: ConsultaOSPublica }
  | { ok: false; tipo: "validacao"; errosCampos: ErrosCamposConsultaOS }
  | { ok: false; tipo: "consulta"; mensagem: string };

const consultaOsInputSchema = z.object({
  numeroOs: z
    .string()
    .trim()
    .min(1, "Informe o número da OS (ex.: OS-2026-0042).")
    .max(30, "Número da OS inválido.")
    .transform((valor) => valor.toUpperCase()),
  ultimos4: z
    .string()
    .trim()
    .regex(/^[0-9]{4}$/, "Informe os 4 últimos dígitos do celular."),
});

const consultaOsLinhaSchema = z.object({
  numero_os: z.string().min(1),
  status: z.enum(STATUS_OS),
  marca: z.string(),
  modelo: z.string(),
  laudo_tecnico: z.string().nullable(),
  previsao_entrega: z.string().nullable(),
});

// Extrai o número da OS da query string (?os=OS-2026-0042), usado em links do WhatsApp (CSU07).
export function extrairNumeroOsDaUrl(search: string): string {
  const params = new URLSearchParams(search);
  const valor = params.get("os") ?? params.get("numero_os") ?? "";
  return valor.trim().toUpperCase().slice(0, 30);
}

// Formata a previsão de entrega em PT-BR; retorna null se a data for ausente ou inválida.
export function formatarPrevisaoEntrega(iso: string | null): string | null {
  if (!iso) return null;
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return null;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(data);
}

// CSU08 / RF11 / RN07 / RNF04: valida entrada, normaliza e executa consulta pública somente leitura.
export async function consultarOsPublica(
  entrada: EntradaConsultaOS,
  executarRpc: ExecutorRpcConsultaOS = executarConsultaOsRpc,
): Promise<ResultadoConsultaOS> {
  const validacao = consultaOsInputSchema.safeParse(entrada);
  if (!validacao.success) {
    const errosCampos: ErrosCamposConsultaOS = {};
    for (const issue of validacao.error.issues) {
      const campo = issue.path[0];
      if (campo === "numeroOs" && !errosCampos.numeroOs) {
        errosCampos.numeroOs = issue.message;
      } else if (campo === "ultimos4" && !errosCampos.ultimos4) {
        errosCampos.ultimos4 = issue.message;
      }
    }
    return { ok: false, tipo: "validacao", errosCampos };
  }

  try {
    const { data, error } = await executarRpc(validacao.data.numeroOs, validacao.data.ultimos4);
    if (error || !Array.isArray(data) || data.length === 0) {
      return { ok: false, tipo: "consulta", mensagem: MENSAGEM_ERRO_GENERICA };
    }

    const linhaValidada = consultaOsLinhaSchema.safeParse(data[0]);
    if (!linhaValidada.success) {
      return { ok: false, tipo: "consulta", mensagem: MENSAGEM_ERRO_GENERICA };
    }

    return { ok: true, dados: linhaValidada.data };
  } catch {
    return { ok: false, tipo: "consulta", mensagem: MENSAGEM_ERRO_GENERICA };
  }
}
