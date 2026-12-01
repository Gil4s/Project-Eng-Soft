export interface MovimentoDaOficina {
  ordens: number;
  clientes: number;
  maquinas: number;
}

export interface ResumoDoSimulador extends MovimentoDaOficina {
  // Falso quando a trava do banco está desligada, para proteger cadastros reais.
  permitido: boolean;
}

export interface SimuladorGateway {
  // O que existe hoje na oficina e seria apagado.
  obterResumo(): Promise<ResumoDoSimulador>;
  // Apaga o movimento da oficina e cria o cenário de demonstração, numa única transação.
  montarCenario(): Promise<MovimentoDaOficina>;
}
