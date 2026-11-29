import { createContext, useContext } from "react";
import type { MaquinasGateway } from "./maquinas.gateway";
import { criarMaquinasGatewaySupabase } from "./maquinas.gateway.supabase";

const gatewayPadrao: MaquinasGateway = criarMaquinasGatewaySupabase();

export const MaquinasGatewayContext = createContext<MaquinasGateway>(gatewayPadrao);

export function useMaquinasGateway(): MaquinasGateway {
  return useContext(MaquinasGatewayContext);
}
