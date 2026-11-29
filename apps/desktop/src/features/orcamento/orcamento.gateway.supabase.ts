import type { HistoricoStatus, StatusOS, SupabaseClient, TipoItem } from "@costuraos/shared";
import { calcularTotaisOrcamento } from "@/application/budgetCalculator";
import {
  montarLinkWaMe,
  montarMensagemOrcamentoWhatsApp,
  normalizarWhatsAppBrasil,
} from "@/application/whatsappMessage";
import { extrairRelacao, formatarNomeMaquina, obterResponsavelAtual } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type { OrcamentoGateway, RegistrarDecisaoInput, SalvarOrcamentoInput } from "./orcamento.gateway";
import type {
  ItemOrcamento,
  MensagemWhatsApp,
  Orcamento,
  OrdemParaOrcamento,
  StatusOrcamento,
} from "./orcamento.model";

interface LinhaOrdemOrcamento {
  id: string;
  numero_os: string;
  status: StatusOrcamento;
  defeito_relatado: string;
  clientes: { nome: string; whatsapp: string | null } | { nome: string; whatsapp: string | null }[] | null;
  equipamentos: { marca: string; modelo: string } | { marca: string; modelo: string }[] | null;
}

interface LinhaItemBanco {
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valor_unitario: number;
}

export interface OpcoesOrcamentoGatewaySupabase {
  getClient?: () => SupabaseClient;
  agora?: () => Date;
  portalUrl?: string;
}

export function criarOrcamentoGatewaySupabase({
  getClient = getSupabaseClient,
  agora = () => new Date(),
  portalUrl,
}: OpcoesOrcamentoGatewaySupabase = {}): OrcamentoGateway {
  return {
    async listarOrdens(): Promise<OrdemParaOrcamento[]> {
      const client = getClient();
      const { data, error } = await client
        .from("ordens_servico")
        .select(
          "id, numero_os, status, defeito_relatado, clientes(nome, whatsapp), equipamentos(marca, modelo)",
        )
        .in("status", ["diagnostico", "aguardando_aprovacao"])
        .order("data_entrada", { ascending: true });

      if (error) {
        throw new Error(`Não foi possível carregar as ordens para orçamento: ${error.message}`);
      }

      return ((data ?? []) as LinhaOrdemOrcamento[]).map((linha) => {
        const cliente = extrairRelacao(linha.clientes);
        const equipamento = extrairRelacao(linha.equipamentos);
        return {
          id: linha.id,
          numero_os: linha.numero_os,
          status: linha.status,
          cliente_nome: cliente?.nome ?? "Cliente não identificado",
          cliente_whatsapp: cliente?.whatsapp ?? null,
          maquina: formatarNomeMaquina(equipamento),
          defeito_relatado: linha.defeito_relatado,
        };
      });
    },

    async obterOrcamento(ordemId: string): Promise<Orcamento> {
      const client = getClient();
      const [ordemRes, itensRes] = await Promise.all([
        client
          .from("ordens_servico")
          .select("id, laudo_tecnico, valor_desconto")
          .eq("id", ordemId)
          .maybeSingle(),
        client
          .from("itens_servico_peca")
          .select("tipo, descricao, quantidade, valor_unitario")
          .eq("ordem_servico_id", ordemId)
          .order("id", { ascending: true }),
      ]);

      if (ordemRes.error) {
        throw new Error(`Não foi possível carregar os dados do orçamento: ${ordemRes.error.message}`);
      }
      if (!ordemRes.data) {
        throw new Error("OS não encontrada. Atualize a lista e tente de novo.");
      }
      if (itensRes.error) {
        throw new Error(`Não foi possível carregar os itens do orçamento: ${itensRes.error.message}`);
      }

      const itens: ItemOrcamento[] = ((itensRes.data ?? []) as LinhaItemBanco[]).map((item) => ({
        tipo: item.tipo,
        descricao: item.descricao,
        quantidade: Number(item.quantidade),
        valor_unitario: Number(item.valor_unitario),
      }));

      return {
        laudo_tecnico: (ordemRes.data.laudo_tecnico as string | null) ?? "",
        itens,
        valor_desconto: Number(ordemRes.data.valor_desconto ?? 0),
      };
    },

    calcularTotais: calcularTotaisOrcamento,

    async salvarOrcamento({
      ordemId,
      laudo_tecnico,
      itens,
      valor_desconto,
    }: SalvarOrcamentoInput): Promise<void> {
      const client = getClient();
      const { data: atual, error: erroBusca } = await client
        .from("ordens_servico")
        .select("id, numero_os, status")
        .eq("id", ordemId)
        .maybeSingle();

      if (erroBusca) {
        throw new Error(`Não foi possível verificar a OS: ${erroBusca.message}`);
      }
      if (!atual) {
        throw new Error("OS não encontrada. Atualize a lista e tente de novo.");
      }

      const statusAtual = atual.status as StatusOS;
      if (statusAtual !== "diagnostico" && statusAtual !== "aguardando_aprovacao") {
        throw new Error(
          `A ${atual.numero_os as string} não está mais em diagnóstico nem aguardando aprovação.`,
        );
      }

      const laudoLimpo = laudo_tecnico.trim();
      if (!laudoLimpo) {
        throw new Error("Escreva o laudo antes de salvar.");
      }

      const totais = calcularTotaisOrcamento(itens, valor_desconto);
      if (totais.valor_total < 0) {
        throw new Error("O desconto não pode ser maior que o valor do orçamento.");
      }

      const { error: erroLimpeza } = await client
        .from("itens_servico_peca")
        .delete()
        .eq("ordem_servico_id", ordemId);

      if (erroLimpeza) {
        throw new Error(`Não foi possível atualizar os itens do orçamento: ${erroLimpeza.message}`);
      }

      if (itens.length > 0) {
        const registrosItens = itens.map((item, indice) => ({
          ordem_servico_id: ordemId,
          tipo: item.tipo,
          servico_id: null,
          descricao: item.descricao.trim(),
          quantidade: item.quantidade,
          valor_unitario: item.valor_unitario,
          subtotal: totais.subtotais[indice] ?? 0,
        }));

        const { error: erroInsercao } = await client.from("itens_servico_peca").insert(registrosItens);
        if (erroInsercao) {
          throw new Error(`Não foi possível gravar os itens do orçamento: ${erroInsercao.message}`);
        }
      }

      const proximoStatus: StatusOS = statusAtual === "diagnostico" ? "aguardando_aprovacao" : statusAtual;

      const { error: erroAtualizacao } = await client
        .from("ordens_servico")
        .update({
          laudo_tecnico: laudoLimpo,
          valor_servicos: totais.valor_servicos,
          valor_pecas: totais.valor_pecas,
          valor_desconto: totais.valor_desconto,
          valor_total: totais.valor_total,
          status: proximoStatus,
        })
        .eq("id", ordemId);

      if (erroAtualizacao) {
        throw new Error(`Não foi possível salvar os valores do orçamento: ${erroAtualizacao.message}`);
      }

      if (statusAtual === "diagnostico") {
        const responsavel = await obterResponsavelAtual(client);
        const { error: erroHistorico } = await client.from("historico_status").insert({
          ordem_servico_id: ordemId,
          status_anterior: "diagnostico",
          status_novo: "aguardando_aprovacao",
          observacao: "Laudo e orçamento registrados.",
          responsavel,
          data_mudanca: agora().toISOString(),
        });
        if (erroHistorico) {
          throw new Error(`Orçamento salvo, mas falhou ao gravar histórico: ${erroHistorico.message}`);
        }
      }
    },

    async registrarDecisao({ ordemId, decisao }: RegistrarDecisaoInput): Promise<HistoricoStatus> {
      const client = getClient();
      const { data: atual, error: erroBusca } = await client
        .from("ordens_servico")
        .select("id, numero_os, status")
        .eq("id", ordemId)
        .maybeSingle();

      if (erroBusca) {
        throw new Error(`Não foi possível verificar a OS: ${erroBusca.message}`);
      }
      if (!atual) {
        throw new Error("OS não encontrada. Atualize a lista e tente de novo.");
      }
      if (atual.status !== "aguardando_aprovacao") {
        throw new Error(`A ${atual.numero_os as string} não está aguardando a decisão do cliente.`);
      }

      const novoStatus: StatusOS = decisao === "aprovado" ? "em_bancada" : "recusada";
      const observacao =
        decisao === "aprovado" ? "Orçamento aprovado pelo cliente." : "Orçamento recusado pelo cliente.";

      const { error: erroAtualizacao } = await client
        .from("ordens_servico")
        .update({ status: novoStatus })
        .eq("id", ordemId);

      if (erroAtualizacao) {
        throw new Error(`Não foi possível registrar a decisão do cliente: ${erroAtualizacao.message}`);
      }

      const responsavel = await obterResponsavelAtual(client);
      const { data: historico, error: erroHistorico } = await client
        .from("historico_status")
        .insert({
          ordem_servico_id: ordemId,
          status_anterior: "aguardando_aprovacao",
          status_novo: novoStatus,
          observacao,
          responsavel,
          data_mudanca: agora().toISOString(),
        })
        .select("*")
        .single();

      if (erroHistorico || !historico) {
        throw new Error(
          `Decisão registrada, mas não foi possível salvar o histórico: ${erroHistorico?.message ?? "erro desconhecido"}`,
        );
      }

      return historico as HistoricoStatus;
    },

    async gerarMensagemWhatsApp(ordemId: string): Promise<MensagemWhatsApp | null> {
      const client = getClient();
      const [ordemRes, itensRes] = await Promise.all([
        client
          .from("ordens_servico")
          .select(
            "id, numero_os, laudo_tecnico, valor_desconto, clientes(nome, whatsapp), equipamentos(marca, modelo)",
          )
          .eq("id", ordemId)
          .maybeSingle(),
        client
          .from("itens_servico_peca")
          .select("tipo, descricao, quantidade, valor_unitario")
          .eq("ordem_servico_id", ordemId)
          .order("id", { ascending: true }),
      ]);

      if (ordemRes.error || !ordemRes.data || itensRes.error) {
        return null;
      }

      const laudo = (ordemRes.data.laudo_tecnico as string | null)?.trim();
      if (!laudo) return null;

      const cliente = extrairRelacao(
        ordemRes.data.clientes as
          { nome: string; whatsapp: string | null } | { nome: string; whatsapp: string | null }[] | null,
      );
      const numero = normalizarWhatsAppBrasil(cliente?.whatsapp ?? null);
      if (!numero) return null;

      const equipamento = extrairRelacao(
        ordemRes.data.equipamentos as
          { marca: string; modelo: string } | { marca: string; modelo: string }[] | null,
      );

      const itens = ((itensRes.data ?? []) as LinhaItemBanco[]).map((item) => ({
        tipo: item.tipo,
        descricao: item.descricao,
        quantidade: Number(item.quantidade),
        valor_unitario: Number(item.valor_unitario),
      }));

      const texto = montarMensagemOrcamentoWhatsApp({
        numeroOs: ordemRes.data.numero_os as string,
        clienteNome: cliente?.nome ?? "Cliente",
        maquina: formatarNomeMaquina(equipamento),
        laudoTecnico: laudo,
        itens,
        valorDesconto: Number(ordemRes.data.valor_desconto ?? 0),
        portalUrl,
      });

      return { texto, url: montarLinkWaMe(numero, texto) };
    },

    async registrarEnvioWhatsApp(ordemId: string): Promise<HistoricoStatus> {
      const client = getClient();
      const { data: atual, error: erroBusca } = await client
        .from("ordens_servico")
        .select("id, status")
        .eq("id", ordemId)
        .maybeSingle();

      if (erroBusca) {
        throw new Error(`Não foi possível verificar a OS: ${erroBusca.message}`);
      }
      if (!atual) {
        throw new Error("OS não encontrada. Atualize a lista e tente de novo.");
      }

      const statusAtual = atual.status as StatusOS;
      const responsavel = await obterResponsavelAtual(client);
      const { data: historico, error: erroHistorico } = await client
        .from("historico_status")
        .insert({
          ordem_servico_id: ordemId,
          status_anterior: statusAtual,
          status_novo: statusAtual,
          observacao: "Orçamento enviado pelo WhatsApp.",
          responsavel,
          data_mudanca: agora().toISOString(),
        })
        .select("*")
        .single();

      if (erroHistorico || !historico) {
        throw new Error(
          `Não foi possível registrar o envio pelo WhatsApp: ${erroHistorico?.message ?? "erro desconhecido"}`,
        );
      }

      return historico as HistoricoStatus;
    },
  };
}
