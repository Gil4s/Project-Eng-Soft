import { createContext, useContext } from "react";
import { criarOrdensEntregaDemonstracao } from "./entrega.demo";
import type { EntregaGateway } from "./entrega.gateway";
import { criarEntregaGatewayMemoria } from "./entrega.gateway.memoria";

// PROVISÓRIO: enquanto o acesso ao banco/Lucas não entra, a tela usa os dados de demonstração.
// Quando a implementação real estiver pronta, troque apenas esta linha.
const gatewayPadrao: EntregaGateway = criarEntregaGatewayMemoria({
  ordens: criarOrdensEntregaDemonstracao(),
  latenciaMs: 180,
});

// Os testes injetam outro gateway via <EntregaGatewayContext.Provider value={...}>.
export const EntregaGatewayContext = createContext<EntregaGateway>(gatewayPadrao);

export function useEntregaGateway(): EntregaGateway {
  return useContext(EntregaGatewayContext);
}
