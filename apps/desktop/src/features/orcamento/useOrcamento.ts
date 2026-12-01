import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { RegistrarDecisaoInput, SalvarOrcamentoInput } from "./orcamento.gateway";
import { useOrcamentoGateway } from "./orcamento.context";

export const orcamentoKeys = {
  todas: ["orcamento"] as const,
  ordens: ["orcamento", "ordens"] as const,
  detalhe: (ordemId: string) => ["orcamento", "detalhe", ordemId] as const,
  whatsapp: (ordemId: string) => ["orcamento", "whatsapp", ordemId] as const,
};

// Salvar e decidir mudam o status da OS: o painel da bancada também precisa recarregar.
const CHAVE_BANCADA = ["bancada"] as const;

export function useOrdensParaOrcamento() {
  const gateway = useOrcamentoGateway();
  return useQuery({ queryKey: orcamentoKeys.ordens, queryFn: () => gateway.listarOrdens() });
}

export function useOrcamentoDaOrdem(ordemId: string) {
  const gateway = useOrcamentoGateway();
  return useQuery({
    queryKey: orcamentoKeys.detalhe(ordemId),
    queryFn: () => gateway.obterOrcamento(ordemId),
  });
}

export function useSalvarOrcamento() {
  const gateway = useOrcamentoGateway();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SalvarOrcamentoInput) => gateway.salvarOrcamento(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orcamentoKeys.todas });
      await queryClient.invalidateQueries({ queryKey: CHAVE_BANCADA });
      void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}

export function useRegistrarDecisao() {
  const gateway = useOrcamentoGateway();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RegistrarDecisaoInput) => gateway.registrarDecisao(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: orcamentoKeys.todas });
      await queryClient.invalidateQueries({ queryKey: CHAVE_BANCADA });
      void queryClient.invalidateQueries({ queryKey: ["pedidos"] });
      void queryClient.invalidateQueries({ queryKey: ["agenda"] });
    },
  });
}

// A mensagem é carregada antes do clique: assim o link abre no próprio clique e o navegador
// não trata a aba como pop-up.
export function useMensagemWhatsApp(ordemId: string, habilitado: boolean) {
  const gateway = useOrcamentoGateway();
  return useQuery({
    queryKey: orcamentoKeys.whatsapp(ordemId),
    queryFn: () => gateway.gerarMensagemWhatsApp(ordemId),
    enabled: habilitado,
  });
}

export function useRegistrarEnvioWhatsApp() {
  const gateway = useOrcamentoGateway();
  return useMutation({ mutationFn: (ordemId: string) => gateway.registrarEnvioWhatsApp(ordemId) });
}
