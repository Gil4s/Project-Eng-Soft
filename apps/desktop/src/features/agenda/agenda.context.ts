import { createContext, useContext } from "react";
import type { AgendaGateway } from "./agenda.gateway";
import { criarAgendaGatewaySupabase } from "./agenda.gateway.supabase";

const gatewayPadrao: AgendaGateway = criarAgendaGatewaySupabase();

export const AgendaGatewayContext = createContext<AgendaGateway>(gatewayPadrao);

export function useAgendaGateway(): AgendaGateway {
  return useContext(AgendaGatewayContext);
}
