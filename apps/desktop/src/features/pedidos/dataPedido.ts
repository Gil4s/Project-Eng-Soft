const FUSO_OFICINA = "America/Fortaleza";
const diaIso = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_OFICINA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const mes = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO_OFICINA, month: "long" });
const semana = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO_OFICINA, weekday: "long" });

export function dataDoPedido(iso: string) {
  const data = new Date(iso);
  const partes = diaIso.formatToParts(data);
  const valor = (tipo: Intl.DateTimeFormatPartTypes) =>
    Number(partes.find((parte) => parte.type === tipo)?.value);
  return {
    ano: valor("year"),
    mes: valor("month"),
    dia: valor("day"),
    nomeMes: mes.format(data),
    diaSemana: semana.format(data),
  };
}
