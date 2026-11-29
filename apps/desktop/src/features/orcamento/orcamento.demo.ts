// PROVISÓRIO: OS fictícias para a tela em memória. Os números batem com a demonstração da Bancada.
import type { OrdemMemoria } from "./orcamento.gateway.memoria";

export function criarOrdensDemonstracao(): OrdemMemoria[] {
  return [
    {
      id: "demo-9006",
      numero_os: "OS-2026-9006",
      status: "diagnostico",
      cliente_nome: "Francisca Lima",
      cliente_whatsapp: "(84) 99812-3344",
      maquina: "Singer 2250",
      defeito_relatado: "Pula ponto no tecido grosso e a linha de baixo embola.",
    },
    {
      id: "demo-9005",
      numero_os: "OS-2026-9005",
      status: "aguardando_aprovacao",
      cliente_nome: "Ana Beatriz",
      cliente_whatsapp: "(84) 99654-1234",
      maquina: "Brother JX4000",
      defeito_relatado: "Motor faz barulho e para depois de alguns minutos.",
      orcamento: {
        laudo_tecnico: "Escovas do motor gastas e eixo sem lubrificação. Recomendada a troca do motor.",
        itens: [
          { tipo: "servico", descricao: "Troca de motor", quantidade: 1, valor_unitario: 120 },
          { tipo: "peca", descricao: "Motor 100 W", quantidade: 1, valor_unitario: 189.9 },
          { tipo: "peca", descricao: "Correia dentada", quantidade: 1, valor_unitario: 24.5 },
        ],
        valor_desconto: 10,
      },
    },
  ];
}
