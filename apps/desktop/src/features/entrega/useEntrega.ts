import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEntregaGateway } from "./entrega.context";
import type {
  ConfirmarDevolucaoInput,
  ConfirmarPagamentoInput,
  IniciarPagamentoSandboxInput,
} from "./entrega.gateway";

const CHAVE_FILA_ENTREGA = ["entrega", "ordens"] as const;
const CHAVE_BANCADA = ["bancada"] as const;

export function useOrdensParaEntrega() {
  const gateway = useEntregaGateway();
  return useQuery({
    queryKey: CHAVE_FILA_ENTREGA,
    queryFn: () => gateway.listarOrdensParaEntrega(),
  });
}

export function useConfirmarDevolucao() {
  const gateway = useEntregaGateway();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConfirmarDevolucaoInput) => gateway.confirmarDevolucao(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVE_FILA_ENTREGA });
      void queryClient.invalidateQueries({ queryKey: CHAVE_BANCADA });
      void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}

export function useIniciarPagamentoSandbox() {
  const gateway = useEntregaGateway();

  return useMutation({
    mutationFn: (input: IniciarPagamentoSandboxInput) => gateway.iniciarPagamentoSandbox(input),
  });
}

export function useConfirmarPagamento() {
  const gateway = useEntregaGateway();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ConfirmarPagamentoInput) => gateway.confirmarPagamento(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVE_FILA_ENTREGA });
      void queryClient.invalidateQueries({ queryKey: CHAVE_BANCADA });
      void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}
