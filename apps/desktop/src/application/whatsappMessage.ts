import type { TipoItem } from "@costuraos/shared";
import { calcularTotaisOrcamento } from "./budgetCalculator";

const formatoReais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function formatarReais(valor: number): string {
  return formatoReais.format(valor).replace(/\u00a0/g, " ");
}

// Normaliza telefone/WhatsApp brasileiro para https://wa.me/55<DDD><numero>.
export function normalizarWhatsAppBrasil(numero: string | null): string | null {
  if (!numero) return null;
  const digitos = numero.replace(/\D/g, "").replace(/^0+/, "");
  if (digitos.length === 10 || digitos.length === 11) return `55${digitos}`;
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) return digitos;
  return null;
}

export function montarLinkWaMe(numeroNormalizado: string, texto: string): string {
  return `https://wa.me/${numeroNormalizado}?text=${encodeURIComponent(texto)}`;
}

export interface ItemMensagemOrcamento {
  tipo: TipoItem;
  descricao: string;
  quantidade: number;
  valor_unitario: number;
}

export interface DadosMensagemOrcamentoWhatsApp {
  numeroOs: string;
  clienteNome: string;
  maquina: string;
  laudoTecnico: string;
  itens: readonly ItemMensagemOrcamento[];
  valorDesconto: number;
  portalUrl?: string;
}

// RF10 / CSU07: texto do orçamento salvo com link para aprovação via WhatsApp.
export function montarMensagemOrcamentoWhatsApp({
  numeroOs,
  clienteNome,
  maquina,
  laudoTecnico,
  itens,
  valorDesconto,
  portalUrl,
}: DadosMensagemOrcamentoWhatsApp): string {
  const totais = calcularTotaisOrcamento(itens, valorDesconto);
  const primeiroNome = clienteNome.trim().split(/\s+/)[0] ?? clienteNome;
  const linhasItens = itens.map(
    (item, i) => `- ${item.descricao} (${item.quantidade}x): ${formatarReais(totais.subtotais[i] ?? 0)}`,
  );

  return [
    `Olá, ${primeiroNome}! O orçamento da sua máquina ${maquina} (${numeroOs}) está pronto.`,
    "",
    `Laudo: ${laudoTecnico}`,
    "",
    "Serviços e peças:",
    ...(linhasItens.length > 0 ? linhasItens : ["- Nenhum item"]),
    ...(totais.valor_desconto > 0 ? [`Desconto: - ${formatarReais(totais.valor_desconto)}`] : []),
    `Total: ${formatarReais(totais.valor_total)}`,
    "",
    ...(portalUrl
      ? [`Acompanhe pelo portal ${portalUrl} com o número da OS e os 4 últimos dígitos do seu celular.`, ""]
      : []),
    "Responda esta mensagem para aprovar ou recusar o orçamento.",
  ].join("\n");
}

export interface DadosComprovanteAberturaWhatsApp {
  numeroOs: string;
  clienteNome: string;
  maquina: string;
  servicoNome: string;
  previsaoEntregaFormatada: string | null;
  acessoriosResumo: readonly string[];
  portalUrl?: string;
}

// Comprovante de abertura de OS (CSU03): envia número da OS, previsão e checklist conferido.
export function montarMensagemAberturaOsWhatsApp({
  numeroOs,
  clienteNome,
  maquina,
  servicoNome,
  previsaoEntregaFormatada,
  acessoriosResumo,
  portalUrl,
}: DadosComprovanteAberturaWhatsApp): string {
  const primeiroNome = clienteNome.trim().split(/\s+/)[0] ?? clienteNome;
  const linhasAcessorios =
    acessoriosResumo.length > 0
      ? acessoriosResumo.map((item) => `- ${item}`)
      : ["- Nenhum acessório adicional registrado"];

  return [
    `Olá, ${primeiroNome}! Recebemos sua máquina ${maquina} na oficina.`,
    `Ordem de serviço: ${numeroOs}`,
    `Serviço inicial: ${servicoNome}`,
    ...(previsaoEntregaFormatada ? [`Previsão de bancada/entrega: ${previsaoEntregaFormatada}`] : []),
    "",
    "Acessórios recebidos:",
    ...linhasAcessorios,
    "",
    ...(portalUrl
      ? [`Acompanhe o andamento em ${portalUrl} usando o número da OS e os 4 últimos dígitos do seu celular.`]
      : ["Guarde o número da OS para acompanhar o andamento do conserto."]),
  ].join("\n");
}
