import { createContext, useContext } from "react";
import type { OrcamentoGateway } from "./orcamento.gateway";
import { criarOrcamentoGatewayMemoria } from "./orcamento.gateway.memoria";
import { criarOrdensDemonstracao } from "./orcamento.demo";

// PROVISÓRIO: enquanto o cálculo e o acesso ao banco não existem, a tela usa a demonstração.
// Quando a implementação real entrar, troque só esta linha.
const gatewayPadrao: OrcamentoGateway = criarOrcamentoGatewayMemoria({
  ordens: criarOrdensDemonstracao(),
  latenciaMs: 250,
  // Opcional no .env: VITE_PORTAL_URL=https://... (o portal ainda não foi publicado).
  portalUrl: import.meta.env.VITE_PORTAL_URL || undefined,
});

// Os testes injetam outro gateway com <OrcamentoGatewayContext.Provider value={...}>.
export const OrcamentoGatewayContext = createContext<OrcamentoGateway>(gatewayPadrao);

export function useOrcamentoGateway(): OrcamentoGateway {
  return useContext(OrcamentoGatewayContext);
}
