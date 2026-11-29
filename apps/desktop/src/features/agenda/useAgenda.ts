import { useQuery } from "@tanstack/react-query";
import { useAgendaGateway } from "./agenda.context";
import { calcularIntervaloGradeMensal } from "./agenda.model";

export const agendaKeys = {
  todas: ["agenda"] as const,
  periodo: (dias: number) => ["agenda", dias] as const,
  mes: (ano: number, mes: number) => ["agenda", "mes", ano, mes] as const,
};

export function useAgendaTecnico(dias = 14) {
  const gateway = useAgendaGateway();
  return useQuery({
    queryKey: agendaKeys.periodo(dias),
    queryFn: () => gateway.carregarAgenda(dias),
  });
}

/** Consulta a ocupação da grade mensal completa (`mes` de 1 a 12) + ordens ativas para a Agenda. */
export function useAgendaMensal(ano: number, mes: number) {
  const gateway = useAgendaGateway();
  const { inicio, dias } = calcularIntervaloGradeMensal(ano, mes);

  return useQuery({
    queryKey: agendaKeys.mes(ano, mes),
    queryFn: () => gateway.carregarAgenda({ inicio, dias }),
  });
}
