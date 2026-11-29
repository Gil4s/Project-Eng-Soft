// PROVISÓRIO: OS fictícias para o painel em memória, no espírito de supabase/seed/demo.sql.
// São 8 máquinas na oficina, para o aviso de lotação (RN05) aparecer na demonstração.
import type { OrdemNaBancada } from "./bancada.model";

function emDias(dias: number, hora = 17): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  data.setHours(hora, 0, 0, 0);
  return data.toISOString();
}

export function criarOrdensDemonstracao(): OrdemNaBancada[] {
  return [
    {
      id: "demo-9001",
      numero_os: "OS-2026-9001",
      status: "pronta",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 40,
      previsao_entrega: emDias(-1),
      cliente_nome: "Maria das Graças",
      maquina: "Singer Facilita Pro",
    },
    {
      id: "demo-9002",
      numero_os: "OS-2026-9002",
      status: "em_bancada",
      classificacao_tempo: "complexo_4h",
      duracao_prevista_min: 240,
      previsao_entrega: emDias(0),
      cliente_nome: "Ateliê Ponto Fino",
      maquina: "Brother PE800 (bordadeira)",
    },
    {
      id: "demo-9003",
      numero_os: "OS-2026-9003",
      status: "em_bancada",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 40,
      previsao_entrega: emDias(-1, 12),
      cliente_nome: "José Carlos",
      maquina: "Janome 2008",
    },
    {
      id: "demo-9004",
      numero_os: "OS-2026-9004",
      status: "aguardando_peca",
      classificacao_tempo: "complexo_4h",
      duracao_prevista_min: 240,
      previsao_entrega: emDias(-2),
      cliente_nome: "Confecções Mossoró",
      maquina: "Siruba overlock 747",
    },
    {
      id: "demo-9005",
      numero_os: "OS-2026-9005",
      status: "aguardando_aprovacao",
      classificacao_tempo: "complexo_4h",
      duracao_prevista_min: 180,
      previsao_entrega: emDias(1),
      cliente_nome: "Ana Beatriz",
      maquina: "Brother JX4000",
    },
    {
      id: "demo-9006",
      numero_os: "OS-2026-9006",
      status: "diagnostico",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 30,
      previsao_entrega: emDias(1),
      cliente_nome: "Francisca Lima",
      maquina: "Singer 2250",
    },
    {
      id: "demo-9007",
      numero_os: "OS-2026-9007",
      status: "recebida",
      classificacao_tempo: "complexo_4h",
      duracao_prevista_min: 240,
      previsao_entrega: emDias(2),
      cliente_nome: "Bordados Sertão",
      maquina: "Tajima 6 agulhas (bordadeira)",
    },
    {
      id: "demo-9008",
      numero_os: "OS-2026-9008",
      status: "recebida",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 40,
      previsao_entrega: emDias(0),
      cliente_nome: "Raimundo Nonato",
      maquina: "Zoje reta industrial",
    },
    {
      id: "demo-9009",
      numero_os: "OS-2026-9009",
      status: "entregue",
      classificacao_tempo: "rapido_40min",
      duracao_prevista_min: 40,
      previsao_entrega: emDias(-3),
      cliente_nome: "Ana Beatriz",
      maquina: "Brother JX4000",
    },
  ];
}
