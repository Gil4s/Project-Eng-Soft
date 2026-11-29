import { createContext, useContext } from "react";
import type { OrcamentoGateway } from "./orcamento.gateway";
import { criarOrcamentoGatewaySupabase } from "./orcamento.gateway.supabase";

const gatewayPadrao: OrcamentoGateway = criarOrcamentoGatewaySupabase({
  portalUrl: import.meta.env.VITE_PORTAL_URL || undefined,
});

// Os testes injetam o gateway em memória com <OrcamentoGatewayContext.Provider value={...}>.
export const OrcamentoGatewayContext = createContext<OrcamentoGateway>(gatewayPadrao);

export function useOrcamentoGateway(): OrcamentoGateway {
  return useContext(OrcamentoGatewayContext);
}
