import { getSupabaseClient } from "@/infrastructure/supabase";
import type { MovimentoDaOficina, SimuladorGateway } from "./simulador.gateway";

async function contar(tabela: "ordens_servico" | "clientes" | "equipamentos"): Promise<number> {
  const { count, error } = await getSupabaseClient()
    .from(tabela)
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(`Não foi possível consultar a oficina: ${error.message}`);
  return count ?? 0;
}

export function criarSimuladorGatewaySupabase(): SimuladorGateway {
  return {
    async obterResumo() {
      const { data, error } = await getSupabaseClient()
        .from("configuracao_oficina")
        .select("permite_simulador")
        .eq("id", 1)
        .single();
      if (error || !data) {
        throw new Error(`Não foi possível consultar a oficina: ${error?.message ?? "configuração ausente"}`);
      }

      const [ordens, clientes, maquinas] = await Promise.all([
        contar("ordens_servico"),
        contar("clientes"),
        contar("equipamentos"),
      ]);
      return { permitido: data.permite_simulador === true, ordens, clientes, maquinas };
    },

    async montarCenario() {
      const { data, error } = await getSupabaseClient().rpc("montar_cenario_demonstracao");
      if (error) throw new Error(`Não foi possível montar o cenário: ${error.message}`);
      return data as MovimentoDaOficina;
    },
  };
}
