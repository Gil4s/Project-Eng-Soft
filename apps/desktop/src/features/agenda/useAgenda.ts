import { useQuery } from "@tanstack/react-query";
import { useAgendaGateway } from "./agenda.context";

export const agendaKeys = {
  todas: ["agenda"] as const,
  periodo: (dias: number) => ["agenda", dias] as const,
};

export function useAgendaTecnico(dias = 14) {
  const gateway = useAgendaGateway();
  return useQuery({
    queryKey: agendaKeys.periodo(dias),
    queryFn: () => gateway.carregarAgenda(dias),
  });
}
