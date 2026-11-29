import { createContext, useContext } from "react";
import type { EntregaGateway } from "./entrega.gateway";
import { criarEntregaGatewaySupabase } from "./entrega.gateway.supabase";

const gatewayPadrao: EntregaGateway = criarEntregaGatewaySupabase();

// Os testes injetam o gateway em memória via <EntregaGatewayContext.Provider value={...}>.
export const EntregaGatewayContext = createContext<EntregaGateway>(gatewayPadrao);

export function useEntregaGateway(): EntregaGateway {
  return useContext(EntregaGatewayContext);
}
