import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { MoverOrdemInput } from "./bancada.gateway";
import { useBancadaGateway } from "./bancada.context";

// Chaves do React Query da bancada. Outras telas (abertura de OS, orçamento, entrega) podem
// invalidar ["bancada"] depois de mudar uma OS, para o painel se atualizar.
export const bancadaKeys = {
  todas: ["bancada"] as const,
  ordens: ["bancada", "ordens"] as const,
  capacidade: ["bancada", "capacidade"] as const,
};

export function useOrdensDaBancada() {
  const gateway = useBancadaGateway();
  return useQuery({ queryKey: bancadaKeys.ordens, queryFn: () => gateway.listarOrdens() });
}

export function useCapacidadeDaBancada() {
  const gateway = useBancadaGateway();
  return useQuery({ queryKey: bancadaKeys.capacidade, queryFn: () => gateway.obterCapacidade() });
}

export function useMoverOrdem() {
  const gateway = useBancadaGateway();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: MoverOrdemInput) => gateway.moverOrdem(input),
    // Mudar o status mexe nas colunas e na lotação: recarrega as duas.
    onSettled: () =>
      Promise.all(
        [bancadaKeys.todas, ["entrega"], ["agenda"], ["orcamento"], ["pedidos"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
