import type {
  ChecklistAcessorios,
  Equipamento,
  LotacaoOficina,
  OrdemServico,
  Servico,
  SupabaseClient,
} from "@costuraos/shared";
import { gerarProximoNumeroOs } from "@/application/serviceOrderNumber";
import { extrairRelacao, formatarNomeMaquina, obterResponsavelAtual } from "@/infrastructure/authSession";
import { getSupabaseClient } from "@/infrastructure/supabase";
import type { AbrirOrdemInput, ClienteResumoOs, OrdemAbertaResumo, OrdensGateway } from "./ordens.gateway";

export interface OpcoesOrdensGatewaySupabase {
  getClient?: () => SupabaseClient;
  agora?: () => Date;
}

function textoOpcional(valor?: string | null): string | null {
  const limpo = valor?.trim();
  return limpo ? limpo : null;
}

function validarAbertura(input: AbrirOrdemInput): void {
  if (!input.cliente_id) throw new Error("Selecione o cliente.");
  if (!input.equipamento_id) throw new Error("Selecione a máquina do cliente.");
  if (!input.servico_id) throw new Error("Selecione um serviço ativo do catálogo (RN02).");
  if (!input.defeito_relatado.trim()) throw new Error("Descreva o defeito relatado pelo cliente.");
  if (!input.checklistConfirmado) {
    throw new Error("Confirme a conferência obrigatória dos acessórios na entrada (RN01).");
  }
  if (!Number.isInteger(input.checklist.quantidade_bobinas) || input.checklist.quantidade_bobinas < 0) {
    throw new Error("A quantidade de bobinas deve ser zero ou maior.");
  }
  if (
    input.duracao_prevista_min !== undefined &&
    (!Number.isInteger(input.duracao_prevista_min) || input.duracao_prevista_min <= 0)
  ) {
    throw new Error("A duração prevista deve ser maior que zero.");
  }
}

export function criarOrdensGatewaySupabase({
  getClient = getSupabaseClient,
  agora = () => new Date(),
}: OpcoesOrdensGatewaySupabase = {}): OrdensGateway {
  return {
    async listarClientes(): Promise<ClienteResumoOs[]> {
      const client = getClient();
      const { data, error } = await client
        .from("clientes")
        .select("id, nome, telefone, whatsapp")
        .order("nome", { ascending: true })
        .limit(200);

      if (error) {
        throw new Error(`Não foi possível carregar os clientes: ${error.message}`);
      }

      return (data ?? []) as ClienteResumoOs[];
    },

    async listarEquipamentosPorCliente(clienteId: string): Promise<Equipamento[]> {
      if (!clienteId) return [];
      const client = getClient();
      const { data, error } = await client
        .from("equipamentos")
        .select("*")
        .eq("cliente_id", clienteId)
        .order("criado_em", { ascending: false });

      if (error) {
        throw new Error(`Não foi possível listar as máquinas do cliente: ${error.message}`);
      }

      return (data ?? []) as Equipamento[];
    },

    async listarServicosAtivos(): Promise<Servico[]> {
      const client = getClient();
      const { data, error } = await client
        .from("servicos")
        .select("*")
        .eq("ativo", true)
        .order("nome", { ascending: true });

      if (error) {
        throw new Error(`Não foi possível carregar o catálogo de serviços: ${error.message}`);
      }

      return ((data ?? []) as Servico[]).map((s) => ({
        ...s,
        duracao_minutos: Number(s.duracao_minutos),
        preco_base: Number(s.preco_base),
      }));
    },

    async obterLotacao(): Promise<LotacaoOficina> {
      const client = getClient();
      const { data, error } = await client.rpc("lotacao_oficina");
      if (error) {
        throw new Error(`Não foi possível consultar a lotação da oficina: ${error.message}`);
      }
      const bruto = extrairRelacao(data as LotacaoOficina | LotacaoOficina[] | null);
      return bruto
        ? {
            maquinas_na_oficina: Number(bruto.maquinas_na_oficina),
            limite_maquinas: Number(bruto.limite_maquinas),
            acima_do_limite: Boolean(bruto.acima_do_limite),
          }
        : { maquinas_na_oficina: 0, limite_maquinas: 8, acima_do_limite: false };
    },

    async sugerirDiaBancada(duracaoMin: number): Promise<string | null> {
      if (!Number.isInteger(duracaoMin) || duracaoMin <= 0) return null;
      const client = getClient();
      const { data, error } = await client.rpc("sugerir_dia_bancada", {
        p_duracao_min: duracaoMin,
      });
      if (error) {
        throw new Error(`Não foi possível calcular o dia sugerido na bancada: ${error.message}`);
      }
      return typeof data === "string" && data.trim() ? data.trim() : null;
    },

    async abrirOrdem(input: AbrirOrdemInput): Promise<OrdemAbertaResumo> {
      validarAbertura(input);
      const client = getClient();
      const dataAgora = agora();
      const ano = dataAgora.getFullYear();

      const [clienteRes, equipamentoRes, servicoRes] = await Promise.all([
        client.from("clientes").select("id, nome, whatsapp").eq("id", input.cliente_id).maybeSingle(),
        client
          .from("equipamentos")
          .select("id, marca, modelo, numero_serie")
          .eq("id", input.equipamento_id)
          .maybeSingle(),
        client.from("servicos").select("id, nome, ativo").eq("id", input.servico_id).maybeSingle(),
      ]);

      if (clienteRes.error || !clienteRes.data) {
        throw new Error("Cliente selecionado não foi encontrado.");
      }
      if (equipamentoRes.error || !equipamentoRes.data) {
        throw new Error("Máquina selecionada não foi encontrada.");
      }
      if (servicoRes.error || !servicoRes.data || !servicoRes.data.ativo) {
        throw new Error("Escolha um serviço ativo do catálogo para abrir a OS (RN02).");
      }

      let ordemCriada: OrdemServico | null = null;
      for (let tentativa = 0; tentativa < 3; tentativa += 1) {
        const { data: existentes, error: erroLista } = await client
          .from("ordens_servico")
          .select("numero_os")
          .like("numero_os", `OS-${ano}-%`);

        if (erroLista) {
          throw new Error(`Não foi possível gerar o número da OS: ${erroLista.message}`);
        }

        const numeros = ((existentes ?? []) as { numero_os: string }[]).map((r) => r.numero_os);
        const numeroOs = gerarProximoNumeroOs(numeros, ano);

        const payloadOrdem: Record<string, unknown> = {
          numero_os: numeroOs,
          cliente_id: input.cliente_id,
          equipamento_id: input.equipamento_id,
          servico_id: input.servico_id,
          defeito_relatado: input.defeito_relatado.trim(),
          previsao_entrega: input.previsao_entrega ?? null,
        };
        if (input.duracao_prevista_min !== undefined) {
          payloadOrdem.duracao_prevista_min = input.duracao_prevista_min;
        }

        const { data: inserida, error: erroInsert } = await client
          .from("ordens_servico")
          .insert(payloadOrdem)
          .select("*")
          .single();

        if (!erroInsert && inserida) {
          ordemCriada = {
            ...(inserida as OrdemServico),
            duracao_prevista_min: Number((inserida as OrdemServico).duracao_prevista_min),
            valor_servicos: Number((inserida as OrdemServico).valor_servicos ?? 0),
            valor_pecas: Number((inserida as OrdemServico).valor_pecas ?? 0),
            valor_desconto: Number((inserida as OrdemServico).valor_desconto ?? 0),
            valor_total: Number((inserida as OrdemServico).valor_total ?? 0),
          };
          break;
        }

        if (erroInsert?.code === "23505" && tentativa < 2) {
          continue;
        }
        throw new Error(
          `Não foi possível abrir a ordem de serviço: ${erroInsert?.message ?? "erro desconhecido"}`,
        );
      }

      if (!ordemCriada) {
        throw new Error("Não foi possível gerar um número único de OS. Tente novamente.");
      }

      const agoraIso = dataAgora.toISOString();
      const { data: checklistCriado, error: erroChecklist } = await client
        .from("checklists_acessorios")
        .insert({
          ordem_servico_id: ordemCriada.id,
          pedal_eletrico: input.checklist.pedal_eletrico,
          cabo_forca: input.checklist.cabo_forca,
          caixa_bobina: input.checklist.caixa_bobina,
          quantidade_bobinas: input.checklist.quantidade_bobinas,
          calcador_instalado: input.checklist.calcador_instalado,
          calcadores_adicionais: textoOpcional(input.checklist.calcadores_adicionais),
          bastidores_bordar: textoOpcional(input.checklist.bastidores_bordar),
          outros_itens: textoOpcional(input.checklist.outros_itens),
          conferido_entrada_em: agoraIso,
        })
        .select("*")
        .single();

      if (erroChecklist || !checklistCriado) {
        throw new Error(
          `OS ${ordemCriada.numero_os} aberta, mas falhou ao gravar checklist: ${erroChecklist?.message ?? "erro desconhecido"}`,
        );
      }

      const responsavel = await obterResponsavelAtual(client);
      const { error: erroHistorico } = await client.from("historico_status").insert({
        ordem_servico_id: ordemCriada.id,
        status_anterior: null,
        status_novo: "recebida",
        observacao: "Abertura da OS no balcão com checklist de acessórios conferido.",
        responsavel,
        data_mudanca: agoraIso,
      });

      if (erroHistorico) {
        throw new Error(
          `OS ${ordemCriada.numero_os} aberta, mas falhou ao registrar histórico: ${erroHistorico.message}`,
        );
      }

      return {
        ordem: ordemCriada,
        checklist: {
          ...(checklistCriado as ChecklistAcessorios),
          quantidade_bobinas: Number((checklistCriado as ChecklistAcessorios).quantidade_bobinas ?? 0),
        },
        cliente_nome: clienteRes.data.nome as string,
        cliente_whatsapp: (clienteRes.data.whatsapp as string | null) ?? null,
        maquina: formatarNomeMaquina(equipamentoRes.data as { marca: string; modelo: string }),
        numero_serie: (equipamentoRes.data.numero_serie as string | null) ?? null,
        servico_nome: servicoRes.data.nome as string,
      };
    },
  };
}
