import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMaquinasGateway } from "./maquinas.context";
import type { SalvarMaquinaInput } from "./maquinas.gateway";

export const maquinasKeys = {
  todas: ["maquinas"] as const,
  lista: (termo: string) => ["maquinas", "lista", termo] as const,
  clientes: ["maquinas", "clientes"] as const,
  historico: (equipamentoId: string) => ["maquinas", "historico", equipamentoId] as const,
};

export function useMaquinas(termo: string) {
  const gateway = useMaquinasGateway();
  return useQuery({
    queryKey: maquinasKeys.lista(termo),
    queryFn: () => gateway.listarMaquinas(termo),
  });
}

export function useClientesOpcoesMaquina(enabled = true) {
  const gateway = useMaquinasGateway();
  return useQuery({
    queryKey: maquinasKeys.clientes,
    enabled,
    queryFn: () => gateway.listarClientesOpcoes(),
  });
}

export function useHistoricoMaquina(equipamentoId: string | null) {
  const gateway = useMaquinasGateway();
  return useQuery({
    queryKey: maquinasKeys.historico(equipamentoId ?? ""),
    queryFn: () => gateway.obterHistoricoMaquina(equipamentoId!),
    enabled: Boolean(equipamentoId),
  });
}

export function useCriarMaquina() {
  const gateway = useMaquinasGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: SalvarMaquinaInput) => gateway.criarMaquina(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: maquinasKeys.todas });
      void qc.invalidateQueries({ queryKey: ["ordens", "equipamentos"] });
    },
  });
}

export function useAtualizarMaquina() {
  const gateway = useMaquinasGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SalvarMaquinaInput }) =>
      gateway.atualizarMaquina(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: maquinasKeys.todas });
      void qc.invalidateQueries({ queryKey: ["ordens", "equipamentos"] });
    },
  });
}
