import { createSupabaseClient, type StatusOS } from "@costuraos/shared";
import type { Session, SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);
}

// Cliente único do banco central inicializado sob demanda para não quebrar testes sem .env.
export function getSupabaseClient(): SupabaseClient {
  if (!cliente) {
    cliente = createSupabaseClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY);
  }
  return cliente;
}

export interface RespostaRpcConsultaOS {
  data: unknown;
  error: { message: string } | null;
}

export type ExecutorRpcConsultaOS = (numeroOs: string, ultimos4: string) => Promise<RespostaRpcConsultaOS>;

// Consulta pública somente leitura via RPC SECURITY DEFINER (RN07, RNF04).
export async function executarConsultaOsRpc(
  numeroOs: string,
  ultimos4: string,
): Promise<RespostaRpcConsultaOS> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("consultar_os_publica", {
    p_numero_os: numeroOs,
    p_ultimos4: ultimos4,
  });

  return {
    data,
    error: error ? { message: error.message } : null,
  };
}

export type StatusLotacaoDia = "livre" | "parcial" | "lotado" | "fechado";

export interface DiaDisponibilidadePublica {
  dia: string;
  funciona: boolean;
  status_lotacao: StatusLotacaoDia;
  minutos_livres: number;
  capacidade_min: number;
  percentual_ocupado: number;
  aceita_rapido: boolean;
  aceita_complexo: boolean;
}

export type ExecutorDisponibilidadePublica = (dias?: number) => Promise<DiaDisponibilidadePublica[]>;

/** Consulta pública da disponibilidade da bancada (sem dados pessoais ou números de OS). */
export async function buscarDisponibilidadePublica(dias = 14): Promise<DiaDisponibilidadePublica[]> {
  if (!isSupabaseConfigured()) return [];
  const { data, error } = await getSupabaseClient().rpc("disponibilidade_publica_bancada", {
    p_dias: dias,
  });
  if (error) {
    throw new Error("Não foi possível carregar a disponibilidade da oficina agora.");
  }
  return Array.isArray(data) ? (data as DiaDisponibilidadePublica[]) : [];
}

export interface OrdemAgendaOperario {
  id: string;
  numero_os: string;
  status: StatusOS;
  duracao_prevista_min: number;
  previsao_entrega: string | null;
  defeito_relatado: string;
  cliente_nome: string;
  maquina: string;
  servico_nome: string | null;
}

export interface AgendaOperarioSnapshot {
  maquinas_na_oficina: number;
  limite_maquinas: number;
  acima_do_limite: boolean;
  ordens: OrdemAgendaOperario[];
}

export type ExecutorAgendaOperario = () => Promise<AgendaOperarioSnapshot>;

interface RawOrdemAgenda {
  id: string;
  numero_os: string;
  status: StatusOS;
  duracao_prevista_min: number | null;
  previsao_entrega: string | null;
  defeito_relatado: string;
  clientes: { nome: string } | { nome: string }[] | null;
  equipamentos: { marca: string; modelo: string } | { marca: string; modelo: string }[] | null;
  servicos: { nome: string } | { nome: string }[] | null;
}

function primeiro<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

/** Visão somente leitura ao vivo para o operário/técnico autenticado (RF08). */
export async function buscarAgendaOperario(): Promise<AgendaOperarioSnapshot> {
  if (!isSupabaseConfigured()) {
    return { maquinas_na_oficina: 0, limite_maquinas: 8, acima_do_limite: false, ordens: [] };
  }

  const supabase = getSupabaseClient();
  const [lotacaoRes, ordensRes] = await Promise.all([
    supabase.rpc("lotacao_oficina"),
    supabase
      .from("ordens_servico")
      .select(
        "id, numero_os, status, duracao_prevista_min, previsao_entrega, defeito_relatado, clientes(nome), equipamentos(marca, modelo), servicos(nome)",
      )
      .in("status", [
        "recebida",
        "diagnostico",
        "aguardando_aprovacao",
        "em_bancada",
        "aguardando_peca",
        "pronta",
      ])
      .order("previsao_entrega", { ascending: true, nullsFirst: false }),
  ]);

  if (lotacaoRes.error) throw new Error(lotacaoRes.error.message);
  if (ordensRes.error) throw new Error(ordensRes.error.message);

  const lotacaoRow = Array.isArray(lotacaoRes.data)
    ? (lotacaoRes.data[0] as
        { maquinas_na_oficina?: number; limite_maquinas?: number; acima_do_limite?: boolean } | undefined)
    : undefined;

  const ordens = ((ordensRes.data ?? []) as RawOrdemAgenda[]).map((row) => {
    const cli = primeiro(row.clientes);
    const eq = primeiro(row.equipamentos);
    const srv = primeiro(row.servicos);
    return {
      id: row.id,
      numero_os: row.numero_os,
      status: row.status,
      duracao_prevista_min: row.duracao_prevista_min ?? 40,
      previsao_entrega: row.previsao_entrega,
      defeito_relatado: row.defeito_relatado,
      cliente_nome: cli?.nome ?? "Cliente",
      maquina: eq ? `${eq.marca} ${eq.modelo}` : "Máquina",
      servico_nome: srv?.nome ?? null,
    };
  });

  return {
    maquinas_na_oficina: lotacaoRow?.maquinas_na_oficina ?? ordens.length,
    limite_maquinas: lotacaoRow?.limite_maquinas ?? 8,
    acima_do_limite: Boolean(lotacaoRow?.acima_do_limite),
    ordens,
  };
}

export type PortalAuthResult =
  { ok: true; needsEmailConfirmation?: boolean } | { ok: false; message: string };

export interface PortalAuthGateway {
  getSession(): Promise<Session | null>;
  onAuthChange(cb: (session: Session | null) => void): () => void;
  signIn(email: string, password: string): Promise<PortalAuthResult>;
  signUp(input: {
    name: string;
    email: string;
    password: string;
    inviteCode: string;
  }): Promise<PortalAuthResult>;
  verifyOtp(email: string, code: string): Promise<PortalAuthResult>;
  resendOtp(email: string): Promise<PortalAuthResult>;
  signOut(): Promise<void>;
}

function traduzirErroAuth(msg: string, status?: number): string {
  const low = msg.toLowerCase();
  if (status === 429 || low.includes("rate limit") || low.includes("security purposes")) {
    return "Muitas tentativas seguidas ou limite de envio de e-mail atingido. Aguarde alguns minutos.";
  }
  if (low.includes("signups not allowed") || low.includes("signup is disabled")) {
    return "O cadastro de contas ainda não foi habilitado no servidor. Peça ao gestor para ativar no Supabase Auth.";
  }
  if (low.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada ou informe o código de 6 dígitos.";
  }
  if (low.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (low.includes("already registered") || low.includes("already exists")) {
    return "Este e-mail já está cadastrado. Use a aba Entrar.";
  }
  if (low.includes("expired") || low.includes("invalid") || low.includes("token")) {
    return "Código inválido ou expirado. Confira o e-mail recebido ou solicite um reenvio.";
  }
  if (low.includes("failed to fetch") || low.includes("network")) {
    return "Sem conexão com o servidor. Verifique sua internet e tente novamente.";
  }
  return "Não foi possível concluir a operação agora. Tente novamente em instantes.";
}

export const portalAuthGateway: PortalAuthGateway = {
  async getSession() {
    if (!isSupabaseConfigured()) return null;
    const { data } = await getSupabaseClient().auth.getSession();
    return data.session ?? null;
  },

  onAuthChange(cb) {
    if (!isSupabaseConfigured()) return () => undefined;
    const { data } = getSupabaseClient().auth.onAuthStateChange((_event, session) => {
      cb(session ?? null);
    });
    return () => data.subscription.unsubscribe();
  },

  async signIn(email, password) {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: "Servidor de autenticação não configurado." };
    }
    const { error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { ok: false, message: traduzirErroAuth(error.message, error.status) };
    return { ok: true };
  },

  async signUp({ name, email, password, inviteCode }) {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: "Servidor de autenticação não configurado." };
    }
    const client = getSupabaseClient();
    const { data: conviteValido, error: conviteErro } = await client.rpc("validar_convite_cadastro", {
      p_codigo: inviteCode.trim(),
    });

    if (conviteErro) {
      return { ok: false, message: traduzirErroAuth(conviteErro.message) };
    }
    if (!conviteValido) {
      return {
        ok: false,
        message: "Código de convite inválido ou limite de tentativas atingido. Peça o código ao gestor.",
      };
    }

    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      // O banco confere o convite e autoriza a conta; sem ele, a conta não acessa nada.
      options: { data: { nome: name.trim(), convite: inviteCode.trim() } },
    });

    if (error) {
      return { ok: false, message: traduzirErroAuth(error.message, error.status) };
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { ok: false, message: "Este e-mail já está cadastrado. Use a aba Entrar." };
    }

    return { ok: true, needsEmailConfirmation: !data.session };
  },

  async verifyOtp(email, code) {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: "Servidor de autenticação não configurado." };
    }
    const { error } = await getSupabaseClient().auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "signup",
    });
    if (error) return { ok: false, message: traduzirErroAuth(error.message, error.status) };
    return { ok: true };
  },

  async resendOtp(email) {
    if (!isSupabaseConfigured()) {
      return { ok: false, message: "Servidor de autenticação não configurado." };
    }
    const { error } = await getSupabaseClient().auth.resend({
      type: "signup",
      email: email.trim(),
    });
    if (error) return { ok: false, message: traduzirErroAuth(error.message, error.status) };
    return { ok: true };
  },

  async signOut() {
    if (!isSupabaseConfigured()) return;
    await getSupabaseClient().auth.signOut();
  },
};
