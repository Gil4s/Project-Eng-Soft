import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlaskConical, LoaderCircle, TriangleAlert } from "lucide-react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CONSULTA_DE_EXEMPLO } from "./simulador.config";
import { useSimuladorGateway } from "./simulador.context";
import type { MovimentoDaOficina } from "./simulador.gateway";

function contado(quantidade: number, singular: string, plural: string) {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`;
}

function descreverMovimento({ ordens, clientes, maquinas }: MovimentoDaOficina) {
  return [
    contado(ordens, "ordem de serviço", "ordens de serviço"),
    `${contado(clientes, "cliente", "clientes")} e ${contado(maquinas, "máquina", "máquinas")}`,
  ].join(", ");
}

// Confirmação antes de trocar o movimento da oficina pelo cenário de demonstração.
export function SimuladorDialog({ onFechar }: { onFechar: () => void }) {
  const gateway = useSimuladorGateway();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const resumo = useQuery({
    queryKey: ["simulador", "resumo"],
    queryFn: () => gateway.obterResumo(),
    // A contagem mostrada precisa ser a de agora.
    gcTime: 0,
    retry: false,
  });

  const montar = useMutation({
    mutationFn: () => gateway.montarCenario(),
    onSuccess: (cenario) => {
      onFechar();
      navigate("/bancada");
      // Tudo o que estava carregado aponta para registros que não existem mais.
      void queryClient.resetQueries();
      toast.success(`Cenário pronto: ${contado(cenario.ordens, "ordem", "ordens")} na oficina.`, {
        description: `Portal do cliente: ${CONSULTA_DE_EXEMPLO.numeroOs} e final ${CONSULTA_DE_EXEMPLO.finalTelefone}.`,
      });
    },
  });

  const montando = montar.isPending;
  const erro = montar.error ?? resumo.error;
  const permitido = resumo.data?.permitido === true;

  return (
    <Dialog
      open
      onOpenChange={(aberto) => {
        if (!aberto && !montando) onFechar();
      }}
    >
      <DialogContent className="sm:max-w-lg" showCloseButton={!montando}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg text-navy">
            <FlaskConical className="size-5 text-amber-600" aria-hidden="true" />
            Montar cenário de demonstração
          </DialogTitle>
          <DialogDescription>
            Cria um cenário pronto, com ordens em todas as etapas, para não precisar montar cartão por cartão.
          </DialogDescription>
        </DialogHeader>

        {resumo.isPending ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <LoaderCircle
              className="size-4 animate-spin text-navy motion-reduce:animate-none"
              aria-hidden="true"
            />
            Conferindo o que existe hoje…
          </p>
        ) : resumo.data && !permitido ? (
          <p className="rounded-xl border border-border bg-muted/50 p-3.5 text-sm">
            O simulador está desligado nesta oficina para proteger os cadastros.
          </p>
        ) : resumo.data ? (
          <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="space-y-1.5 text-sm">
              <p>
                <strong>Será apagado:</strong> {descreverMovimento(resumo.data)}, com orçamentos, pagamentos e
                histórico.
              </p>
              <p>Continuam como estão: catálogo de serviços, configurações e contas.</p>
              <p className="font-semibold">
                Vale para todos os computadores e para o portal, e não dá para desfazer.
              </p>
            </div>
          </div>
        ) : null}

        {erro && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {erro.message}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={montando} onClick={onFechar}>
            {resumo.data && !permitido ? "Entendi" : "Cancelar"}
          </Button>
          {resumo.isError ? (
            <Button type="button" onClick={() => void resumo.refetch()}>
              Tentar de novo
            </Button>
          ) : permitido ? (
            <Button type="button" disabled={montando} onClick={() => montar.mutate()}>
              {montando && (
                <LoaderCircle className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              )}
              {montando ? "Montando o cenário…" : "Apagar e montar cenário"}
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
