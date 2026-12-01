import type { Equipamento } from "@costuraos/shared";

// Mantém a série acessível à etiqueta e à busca das versões anteriores.
export function serieDaDescricao(descricao: string): string | null {
  const serie = /^n[uú]mero de s[eé]rie[ \t]*:[ \t]*([^\r\n]*)/im.exec(descricao)?.[1].trim();
  return serie && serie.length <= 100 ? serie : null;
}

export function descricaoDaMaquina(
  maquina: Pick<Equipamento, "numero_serie" | "estado_conservacao">,
): string {
  const descricao = maquina.estado_conservacao ?? "";
  if (maquina.numero_serie && serieDaDescricao(descricao) !== maquina.numero_serie) {
    return [`Número de série: ${maquina.numero_serie}`, descricao].filter(Boolean).join("\n");
  }
  return descricao;
}
