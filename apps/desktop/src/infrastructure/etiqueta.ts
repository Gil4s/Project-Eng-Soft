import { invoke, isTauri } from "@tauri-apps/api/core";

export interface DadosEtiquetaOs {
  numero_os: string;
  cliente_nome: string;
  maquina: string;
  numero_serie?: string | null;
  servico_nome: string;
  previsao_entrega?: string | null;
  acessorios: string[];
  largura_colunas?: number;
}

function centralizar(texto: string, largura: number): string {
  if (texto.length >= largura) return texto;
  const espacos = Math.floor((largura - texto.length) / 2);
  return `${" ".repeat(espacos)}${texto}`;
}

function quebrarLinha(texto: string, largura: number): string[] {
  const limpo = texto.trim();
  if (!limpo) return [];
  const linhas: string[] = [];
  let atual = "";

  for (const palavra of limpo.split(/\s+/)) {
    if (!atual) {
      atual = palavra;
    } else if (atual.length + 1 + palavra.length <= largura) {
      atual += ` ${palavra}`;
    } else {
      linhas.push(atual);
      atual = palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

// Espelho puro em TypeScript do formatador Rust (para pré-visualização no navegador e testes).
export function formatarEtiquetaLocal(dados: DadosEtiquetaOs): string {
  const largura = Math.min(Math.max(dados.largura_colunas ?? 32, 24), 64);
  const divisorDuplo = "=".repeat(largura);
  const divisorSimples = "-".repeat(largura);

  const linhas = [
    divisorDuplo,
    centralizar("COSTURAOS - OFICINA", largura),
    centralizar(dados.numero_os.trim(), largura),
    divisorDuplo,
    ...quebrarLinha(`Cliente: ${dados.cliente_nome.trim()}`, largura),
    ...quebrarLinha(`Maquina: ${dados.maquina.trim()}`, largura),
  ];

  if (dados.numero_serie?.trim()) {
    linhas.push(...quebrarLinha(`Serie: ${dados.numero_serie.trim()}`, largura));
  }
  linhas.push(...quebrarLinha(`Servico: ${dados.servico_nome.trim()}`, largura));
  if (dados.previsao_entrega?.trim()) {
    linhas.push(...quebrarLinha(`Previsao: ${dados.previsao_entrega.trim()}`, largura));
  }

  linhas.push(divisorSimples, "Acessorios (RN01):");
  const acessoriosLimpos = dados.acessorios.map((item) => item.trim()).filter(Boolean);
  if (acessoriosLimpos.length === 0) {
    linhas.push("- Somente a maquina");
  } else {
    for (const item of acessoriosLimpos) {
      linhas.push(...quebrarLinha(`- ${item}`, largura));
    }
  }

  linhas.push(divisorDuplo, "");
  return linhas.join("\n");
}

// Chama o comando nativo Rust quando rodando no Tauri; fora dele, usa o formatador local.
export async function gerarEtiquetaTermica(dados: DadosEtiquetaOs): Promise<string> {
  if (isTauri()) {
    return invoke<string>("gerar_etiqueta_termica", { dados });
  }
  return formatarEtiquetaLocal(dados);
}

// Grava o arquivo .txt pronto para spool térmico via comando Rust (ou download no navegador).
export async function salvarEtiquetaParaImpressao(dados: DadosEtiquetaOs): Promise<string | null> {
  if (isTauri()) {
    return invoke<string>("salvar_etiqueta_para_impressao", { dados });
  }

  const texto = formatarEtiquetaLocal(dados);
  if (typeof window !== "undefined" && typeof URL.createObjectURL === "function") {
    const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `costuraos-etiqueta-${dados.numero_os.replace(/[^A-Za-z0-9_-]/g, "")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }
  return null;
}
