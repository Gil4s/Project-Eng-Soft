import { useState } from "react";
import type { ConfiguracaoOficina } from "@costuraos/shared";
import { Save, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { ConviteOperadoresCard } from "@/features/servicos/ConviteOperadoresCard";
import { useAtualizarConfiguracaoOficina, useConfiguracaoOficina } from "@/features/servicos/useServicos";

const DIAS_SEMANA = [
  { codigo: 1, sigla: "Seg", nome: "Segunda-feira" },
  { codigo: 2, sigla: "Ter", nome: "Terça-feira" },
  { codigo: 3, sigla: "Qua", nome: "Quarta-feira" },
  { codigo: 4, sigla: "Qui", nome: "Quinta-feira" },
  { codigo: 5, sigla: "Sex", nome: "Sexta-feira" },
  { codigo: 6, sigla: "Sáb", nome: "Sábado" },
  { codigo: 7, sigla: "Dom", nome: "Domingo" },
] as const;

function ConfiguracaoCapacidadeCard({ config }: { config: ConfiguracaoOficina }) {
  const atualizarConfig = useAtualizarConfiguracaoOficina();
  const [capacidadeMin, setCapacidadeMin] = useState(String(config.capacidade_diaria_min));
  const [limiteMaquinas, setLimiteMaquinas] = useState(String(config.limite_maquinas_simultaneas));
  const [dias, setDias] = useState<number[]>(config.dias_funcionamento);
  const [fuso, setFuso] = useState(config.fuso_horario);

  function alternarDia(codigo: number) {
    setDias((atual) =>
      atual.includes(codigo) ? atual.filter((d) => d !== codigo) : [...atual, codigo].sort((a, b) => a - b),
    );
  }

  async function handleSalvarConfig(event: React.FormEvent) {
    event.preventDefault();
    const cap = Number.parseInt(capacidadeMin, 10);
    const lim = Number.parseInt(limiteMaquinas, 10);

    try {
      await atualizarConfig.mutateAsync({
        capacidade_diaria_min: cap,
        limite_maquinas_simultaneas: lim,
        dias_funcionamento: dias,
        fuso_horario: fuso,
      });
      toast.success("Capacidade da oficina atualizada.");
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível salvar a configuração.");
    }
  }

  const capNum = Number.parseInt(capacidadeMin, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-navy" aria-hidden="true" />
          Funcionamento da oficina
        </CardTitle>
        <CardDescription>
          A agenda usa estes horários e limites para sugerir a previsão de entrega.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={handleSalvarConfig}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cap-diaria-min">Tempo de bancada por dia (minutos)</Label>
              <Input
                id="cap-diaria-min"
                type="number"
                min={30}
                step={1}
                value={capacidadeMin}
                onChange={(e) => setCapacidadeMin(e.target.value)}
                required
              />
              <span className="text-xs text-muted-foreground">
                {Number.isFinite(capNum) && capNum > 0
                  ? `Equivale a ${formatarMinutos(capNum)} por dia útil.`
                  : "Informe um valor em minutos."}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="limite-maquinas">Limite físico (máquinas na oficina)</Label>
              <Input
                id="limite-maquinas"
                type="number"
                min={1}
                step={1}
                value={limiteMaquinas}
                onChange={(e) => setLimiteMaquinas(e.target.value)}
                required
              />
              <span className="text-xs text-muted-foreground">
                Conta todas as máquinas não entregues e não recusadas.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="fuso-oficina">Fuso horário da oficina</Label>
              <Input
                id="fuso-oficina"
                type="text"
                value={fuso}
                onChange={(e) => setFuso(e.target.value)}
                required
              />
              <span className="text-xs text-muted-foreground">Ex.: America/Fortaleza.</span>
            </div>
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium text-foreground">Dias de funcionamento</legend>
            <div className="flex flex-wrap gap-2">
              {DIAS_SEMANA.map((dia) => {
                const ativo = dias.includes(dia.codigo);
                return (
                  <button
                    key={dia.codigo}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => alternarDia(dia.codigo)}
                    aria-label={dia.nome}
                    className={`min-h-11 min-w-11 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                      ativo
                        ? "border-navy bg-navy text-paper"
                        : "border-border bg-card text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {dia.sigla}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {dias.length === 0 && (
            <p role="status" className="text-sm text-destructive">
              Selecione pelo menos um dia de funcionamento.
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={atualizarConfig.isPending || dias.length === 0}>
              <Save aria-hidden="true" className="size-4" />
              {atualizarConfig.isPending ? "Salvando..." : "Salvar funcionamento"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function AjustesPage() {
  const configuracao = useConfiguracaoOficina();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      {configuracao.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando funcionamento da oficina…
        </p>
      )}
      {configuracao.isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/30 bg-card p-4 text-sm"
        >
          <p>Não foi possível carregar o funcionamento da oficina.</p>
          <Button variant="outline" onClick={() => void configuracao.refetch()}>
            Tentar novamente
          </Button>
        </div>
      )}
      {configuracao.data && (
        <ConfiguracaoCapacidadeCard key={JSON.stringify(configuracao.data)} config={configuracao.data} />
      )}
      <details className="rounded-xl border border-border bg-card">
        <summary className="min-h-11 cursor-pointer rounded-xl px-4 py-3 font-semibold text-navy focus-visible:outline-ring">
          Acesso da equipe
        </summary>
        <div className="px-3 pb-3">
          <ConviteOperadoresCard />
        </div>
      </details>
    </div>
  );
}
