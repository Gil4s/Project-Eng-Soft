import { createContext, useContext } from "react";
import type { OrdensGateway } from "./ordens.gateway";
import { criarOrdensGatewaySupabase } from "./ordens.gateway.supabase";

const gatewayPadrao: OrdensGateway = criarOrdensGatewaySupabase();

export const OrdensGatewayContext = createContext<OrdensGateway>(gatewayPadrao);

export function useOrdensGateway(): OrdensGateway {
  return useContext(OrdensGatewayContext);
}
