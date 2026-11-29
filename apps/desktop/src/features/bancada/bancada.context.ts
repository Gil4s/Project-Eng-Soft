import { createContext, useContext } from "react";
import type { BancadaGateway } from "./bancada.gateway";
import { criarBancadaGatewaySupabase } from "./bancada.gateway.supabase";

const gatewayPadrao: BancadaGateway = criarBancadaGatewaySupabase();

// Os testes injetam o gateway em memória com <BancadaGatewayContext.Provider value={...}>.
export const BancadaGatewayContext = createContext<BancadaGateway>(gatewayPadrao);

export function useBancadaGateway(): BancadaGateway {
  return useContext(BancadaGatewayContext);
}
