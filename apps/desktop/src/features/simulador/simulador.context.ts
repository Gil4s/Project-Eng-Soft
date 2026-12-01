import { createContext, useContext } from "react";
import type { SimuladorGateway } from "./simulador.gateway";
import { criarSimuladorGatewaySupabase } from "./simulador.gateway.supabase";

// Os testes injetam um gateway falso com <SimuladorGatewayContext.Provider value={...}>.
export const SimuladorGatewayContext = createContext<SimuladorGateway>(criarSimuladorGatewaySupabase());

export function useSimuladorGateway(): SimuladorGateway {
  return useContext(SimuladorGatewayContext);
}
