import { calcularIntervaloGradeMensal } from "@/features/agenda/agenda.model";

import { dataDoPedido } from "./dataPedido";

const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function MiniCalendarioPedido({ entrada }: { entrada: string }) {
  const { dia, nomeMes, ano } = dataDoPedido(entrada);
  return (
    <time
      dateTime={entrada}
      aria-label={`Entrada em ${dia} de ${nomeMes} de ${ano}`}
      className="flex min-w-17 flex-col overflow-hidden rounded-xl border border-navy/14 bg-card text-center text-navy shadow-2xs"
    >
      <span className="bg-navy/8 px-2 py-1 text-[10px] font-semibold capitalize">{nomeMes}</span>
      <strong className="px-2 py-1 text-xl leading-none tabular-nums">{dia}</strong>
    </time>
  );
}

export function CalendarioPedido({ entrada }: { entrada: string }) {
  const { ano, mes, dia, nomeMes } = dataDoPedido(entrada);
  const { inicio, semanas } = calcularIntervaloGradeMensal(ano, mes);
  const [anoInicio, mesInicio, diaInicio] = inicio.split("-").map(Number);

  return (
    <div className="min-w-0 rounded-xl border border-border bg-paper px-2 py-2 sm:px-3">
      <table className="w-full table-fixed border-separate border-spacing-y-0.5 text-center text-xs">
        <caption className="pb-1.5 text-left font-semibold text-navy">
          <span className="capitalize">{nomeMes}</span> de {ano}
        </caption>
        <thead>
          <tr>
            {DIAS.map((nome) => (
              <th key={nome} scope="col" className="font-medium text-muted-foreground">
                {nome}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: semanas }, (_, linha) => (
            <tr key={linha}>
              {DIAS.map((nome, coluna) => {
                const data = new Date(anoInicio!, mesInicio! - 1, diaInicio! + linha * 7 + coluna, 12);
                const doMes = data.getMonth() === mes - 1;
                const selecionado = doMes && data.getDate() === dia;
                return (
                  <td key={nome} className="p-0">
                    <span
                      aria-label={selecionado ? `Entrada do pedido, dia ${dia}` : undefined}
                      className={`mx-auto grid size-5.5 place-items-center rounded-full tabular-nums ${selecionado ? "bg-navy font-bold text-white" : "text-ink/80"}`}
                    >
                      {doMes ? data.getDate() : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
