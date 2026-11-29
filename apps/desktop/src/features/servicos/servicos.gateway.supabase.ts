import type { ConfiguracaoOficina, Servico, SupabaseClient } from "@costuraos/shared";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type {
  AtualizarConfiguracaoInput,
  AtualizarServicoInput,
  CriarServicoInput,
  ServicosGateway,
} from "./servicos.gateway";

export interface OpcoesServicosGatewaySupabase {
  getClient?: () => SupabaseClient;
}

function mapearServico(bruto: Servico): Servico {
  return {
    ...bruto,
    duracao_minutos: Number(bruto.duracao_minutos),
    preco_base: Number(bruto.preco_base),
    ativo: Boolean(bruto.ativo),
  };
}

function mapearConfiguracao(bruto: ConfiguracaoOficina): ConfiguracaoOficina {
  return {
    ...bruto,
    id: Number(bruto.id),
    capacidade_diaria_min: Number(bruto.capacidade_diaria_min),
    limite_maquinas_simultaneas: Number(bruto.limite_maquinas_simultaneas),
    dias_funcionamento: (bruto.dias_funcionamento ?? []).map(Number).sort((a, b) => a - b),
  };
}

function validarDadosServico(input: CriarServicoInput): void {
  if (!input.nome.trim()) {
    throw new Error("Informe o nome do serviço.");
  }
  if (!Number.isInteger(input.duracao_minutos) || input.duracao_minutos <= 0) {
    throw new Error("A duração prevista deve ser um número inteiro maior que zero (em minutos).");
  }
  if (!Number.isFinite(input.preco_base) || input.preco_base < 0) {
    throw new Error("O preço base não pode ser negativo.");
  }
}

export function criarServicosGatewaySupabase({
  getClient = getSupabaseClient,
}: OpcoesServicosGatewaySupabase = {}): ServicosGateway {
  return {
    async listarServicos(): Promise<Servico[]> {
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .select("*")
        .order("ativo", { ascending: false })
        .order("nome", { ascending: true });

      if (error) {
        throw new Error(`Não foi possível carregar o catálogo de serviços: ${error.message}`);
      }

      return ((data ?? []) as Servico[]).map(mapearServico);
    },

    async criarServico(input: CriarServicoInput): Promise<Servico> {
      validarDadosServico(input);
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .insert({
          nome: input.nome.trim(),
          classificacao_tempo: input.classificacao_tempo,
          duracao_minutos: input.duracao_minutos,
          preco_base: input.preco_base,
          ativo: true,
        })
        .select("*")
        .single();

      if (error || !data) {
        if (error?.code === "23505") {
          throw new Error("Já existe um serviço cadastrado com esse nome.");
        }
        throw new Error(`Não foi possível cadastrar o serviço: ${error?.message ?? "erro desconhecido"}`);
      }

      return mapearServico(data as Servico);
    },

    async atualizarServico(input: AtualizarServicoInput): Promise<Servico> {
      validarDadosServico(input);
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .update({
          nome: input.nome.trim(),
          classificacao_tempo: input.classificacao_tempo,
          duracao_minutos: input.duracao_minutos,
          preco_base: input.preco_base,
        })
        .eq("id", input.id)
        .select("*")
        .single();

      if (error || !data) {
        if (error?.code === "23505") {
          throw new Error("Já existe outro serviço cadastrado com esse nome.");
        }
        throw new Error(`Não foi possível atualizar o serviço: ${error?.message ?? "erro desconhecido"}`);
      }

      return mapearServico(data as Servico);
    },

    async alternarAtivo(id: string, ativo: boolean): Promise<Servico> {
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .update({ ativo })
        .eq("id", id)
        .select("*")
        .single();

      if (error || !data) {
        throw new Error(
          `Não foi possível alterar o status do serviço: ${error?.message ?? "erro desconhecido"}`,
        );
      }

      return mapearServico(data as Servico);
    },

    async obterConfiguracao(): Promise<ConfiguracaoOficina> {
      const client = getClient();
      const { data, error } = await client.from("configuracao_oficina").select("*").eq("id", 1).single();

      if (error || !data) {
        throw new Error(
          `Não foi possível carregar a configuração da oficina: ${error?.message ?? "erro desconhecido"}`,
        );
      }

      return mapearConfiguracao(data as ConfiguracaoOficina);
    },

    async atualizarConfiguracao(input: AtualizarConfiguracaoInput): Promise<ConfiguracaoOficina> {
      if (!Number.isInteger(input.capacidade_diaria_min) || input.capacidade_diaria_min <= 0) {
        throw new Error("A capacidade diária da bancada deve ser maior que zero.");
      }
      if (!Number.isInteger(input.limite_maquinas_simultaneas) || input.limite_maquinas_simultaneas <= 0) {
        throw new Error("O limite de máquinas simultâneas deve ser maior que zero.");
      }
      const diasLimpos = [...new Set(input.dias_funcionamento)]
        .filter((d) => Number.isInteger(d) && d >= 1 && d <= 7)
        .sort((a, b) => a - b);
      if (diasLimpos.length === 0) {
        throw new Error("Selecione pelo menos um dia de funcionamento da oficina.");
      }

      const client = getClient();
      const { data, error } = await client
        .from("configuracao_oficina")
        .update({
          capacidade_diaria_min: input.capacidade_diaria_min,
          limite_maquinas_simultaneas: input.limite_maquinas_simultaneas,
          dias_funcionamento: diasLimpos,
          fuso_horario: input.fuso_horario.trim() || "America/Fortaleza",
        })
        .eq("id", 1)
        .select("*")
        .single();

      if (error || !data) {
        throw new Error(
          `Não foi possível salvar a configuração da oficina: ${error?.message ?? "erro desconhecido"}`,
        );
      }

      return mapearConfiguracao(data as ConfiguracaoOficina);
    },
  };
}
