import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useOrdensGateway } from "./ordens.context";
import type { AbrirOrdemInput } from "./ordens.gateway";

export const ordensKeys = {
  clientes: ["ordens", "clientes"] as const,
  equipamentos: (clienteId: string) => ["ordens", "equipamentos", clienteId] as const,
  servicosAtivos: ["ordens", "servicos-ativos"] as const,
  lotacao: ["ordens", "lotacao"] as const,
  sugestaoDia: (duracaoMin: number) => ["ordens", "sugestao-dia", duracaoMin] as const,
};

export function useClientesAberturaOs() {
  const gateway = useOrdensGateway();
  return useQuery({
    queryKey: ordensKeys.clientes,
    queryFn: () => gateway.listarClientes(),
  });
}

export function useEquipamentosCliente(clienteId: string) {
  const gateway = useOrdensGateway();
  return useQuery({
    queryKey: ordensKeys.equipamentos(clienteId),
    queryFn: () => gateway.listarEquipamentosPorCliente(clienteId),
    enabled: Boolean(clienteId),
  });
}

export function useServicosAtivos() {
  const gateway = useOrdensGateway();
  return useQuery({
    queryKey: ordensKeys.servicosAtivos,
    queryFn: () => gateway.listarServicosAtivos(),
  });
}

export function useLotacaoAberturaOs() {
  const gateway = useOrdensGateway();
  return useQuery({
    queryKey: ordensKeys.lotacao,
    queryFn: () => gateway.obterLotacao(),
  });
}

export function useSugestaoDiaBancada(duracaoMin: number) {
  const gateway = useOrdensGateway();
  return useQuery({
    queryKey: ordensKeys.sugestaoDia(duracaoMin),
    queryFn: () => gateway.sugerirDiaBancada(duracaoMin),
    enabled: Number.isInteger(duracaoMin) && duracaoMin > 0,
  });
}

export function useAbrirOrdem() {
  const gateway = useOrdensGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationKey: ["ordens", "abrir"],
    mutationFn: (input: AbrirOrdemInput) => gateway.abrirOrdem(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["bancada"] });
      void qc.invalidateQueries({ queryKey: ["agenda"] });
      void qc.invalidateQueries({ queryKey: ["entrega"] });
      void qc.invalidateQueries({ queryKey: ["ordens", "sugestao-dia"] });
      void qc.invalidateQueries({ queryKey: ["maquinas"] });
      void qc.invalidateQueries({ queryKey: ordensKeys.lotacao });
    },
  });
}
