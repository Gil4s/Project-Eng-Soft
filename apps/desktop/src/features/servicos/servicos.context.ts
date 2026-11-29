import { createContext, useContext } from "react";
import type { ServicosGateway } from "./servicos.gateway";
import { criarServicosGatewaySupabase } from "./servicos.gateway.supabase";

const gatewayPadrao: ServicosGateway = criarServicosGatewaySupabase();

export const ServicosGatewayContext = createContext<ServicosGateway>(gatewayPadrao);

export function useServicosGateway(): ServicosGateway {
  return useContext(ServicosGatewayContext);
}
