import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServicosGateway } from "./servicos.context";
import type {
  AtualizarConfiguracaoInput,
  AtualizarServicoInput,
  CriarServicoInput,
} from "./servicos.gateway";

export const servicosKeys = {
  todos: ["servicos"] as const,
  lista: ["servicos", "lista"] as const,
  configuracao: ["servicos", "configuracao"] as const,
};

export function useCatalogoServicos() {
  const gateway = useServicosGateway();
  return useQuery({
    queryKey: servicosKeys.lista,
    queryFn: () => gateway.listarServicos(),
  });
}

export function useConfiguracaoOficina() {
  const gateway = useServicosGateway();
  return useQuery({
    queryKey: servicosKeys.configuracao,
    queryFn: () => gateway.obterConfiguracao(),
  });
}

export function useCriarServico() {
  const gateway = useServicosGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: CriarServicoInput) => gateway.criarServico(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: servicosKeys.lista });
      void qc.invalidateQueries({ queryKey: ["ordens", "servicos-ativos"] });
    },
  });
}

export function useAtualizarServico() {
  const gateway = useServicosGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: AtualizarServicoInput) => gateway.atualizarServico(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: servicosKeys.lista });
      void qc.invalidateQueries({ queryKey: ["ordens", "servicos-ativos"] });
    },
  });
}

export function useAlternarAtivoServico() {
  const gateway = useServicosGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ativo }: { id: string; ativo: boolean }) => gateway.alternarAtivo(id, ativo),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: servicosKeys.lista });
      void qc.invalidateQueries({ queryKey: ["ordens", "servicos-ativos"] });
    },
  });
}

export function useAtualizarConfiguracaoOficina() {
  const gateway = useServicosGateway();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: AtualizarConfiguracaoInput) => gateway.atualizarConfiguracao(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: servicosKeys.configuracao });
      void qc.invalidateQueries({ queryKey: ["bancada", "capacidade"] });
      void qc.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}
