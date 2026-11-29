// Gera o próximo número sequencial único no formato OS-AAAA-NNNN (RF05).
// Ignora a faixa 9000–9999 reservada aos dados de demonstração (supabase/seed/demo.sql)
// enquanto houver espaço na faixa operacional 0001–8999.
export function gerarProximoNumeroOs(
  numerosExistentes: readonly string[],
  ano = new Date().getFullYear(),
): string {
  const prefixo = `OS-${ano}-`;
  const regex = new RegExp(`^OS-${ano}-(\\d+)$`, "i");

  let maiorOperacional = 0;
  let maiorGeral = 0;

  for (const numero of numerosExistentes) {
    const match = regex.exec(numero.trim());
    if (!match) continue;
    const seq = Number.parseInt(match[1]!, 10);
    if (!Number.isFinite(seq) || seq <= 0) continue;
    if (seq > maiorGeral) maiorGeral = seq;
    if (seq < 9000 && seq > maiorOperacional) maiorOperacional = seq;
  }

  const proximo = maiorOperacional < 8999 ? maiorOperacional + 1 : maiorGeral + 1;
  return `${prefixo}${String(proximo).padStart(4, "0")}`;
}
