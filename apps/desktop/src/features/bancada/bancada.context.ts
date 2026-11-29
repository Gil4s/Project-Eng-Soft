import { createContext, useContext } from "react";
import type { BancadaGateway } from "./bancada.gateway";
import { criarBancadaGatewayMemoria } from "./bancada.gateway.memoria";
import { criarOrdensDemonstracao } from "./bancada.demo";

// PROVISÓRIO: enquanto o acesso ao banco não existe, o painel usa os dados de demonstração.
// Quando a implementação real entrar, troque só esta linha.
const gatewayPadrao: BancadaGateway = criarBancadaGatewayMemoria({
  ordens: criarOrdensDemonstracao(),
  latenciaMs: 250,
});

// Os testes injetam outro gateway com <BancadaGatewayContext.Provider value={...}>.
export const BancadaGatewayContext = createContext<BancadaGateway>(gatewayPadrao);

export function useBancadaGateway(): BancadaGateway {
  return useContext(BancadaGatewayContext);
}
