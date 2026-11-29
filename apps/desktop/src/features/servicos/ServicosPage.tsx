import { useState } from "react";
import {
  TIPO_TEMPO,
  TIPO_TEMPO_LABEL,
  type ConfiguracaoOficina,
  type Servico,
  type TipoTempo,
} from "@costuraos/shared";
import { Pencil, Plus, Power, Save, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatarMinutos } from "@/features/bancada/bancada.model";
import { formatarMoeda } from "@/features/entrega/entrega.model";
import { ConviteOperadoresCard } from "./ConviteOperadoresCard";
import {
  useAlternarAtivoServico,
  useAtualizarConfiguracaoOficina,
  useAtualizarServico,
  useCatalogoServicos,
  useConfiguracaoOficina,
  useCriarServico,
} from "./useServicos";

const DIAS_SEMANA = [
  { codigo: 1, sigla: "Seg", nome: "Segunda-feira" },
  { codigo: 2, sigla: "Ter", nome: "Terça-feira" },
  { codigo: 3, sigla: "Qua", nome: "Quarta-feira" },
  { codigo: 4, sigla: "Qui", nome: "Quinta-feira" },
  { codigo: 5, sigla: "Sex", nome: "Sexta-feira" },
  { codigo: 6, sigla: "Sáb", nome: "Sábado" },
  { codigo: 7, sigla: "Dom", nome: "Domingo" },
] as const;

type FiltroCatalogo = "todos" | "ativos" | "inativos";

interface ServicoFormState {
  id: string | null;
  nome: string;
  classificacao_tempo: TipoTempo;
  duracao_minutos: string;
  preco_base: string;
}

const FORM_INICIAL: ServicoFormState = {
  id: null,
  nome: "",
  classificacao_tempo: "rapido_40min",
  duracao_minutos: "40",
  preco_base: "60",
};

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
          Capacidade da bancada e funcionamento (RN05)
        </CardTitle>
        <CardDescription>
          Define o tempo diário da bancada e o limite físico de máquinas para os avisos e a sugestão de
          entrega.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={handleSalvarConfig}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cap-diaria-min">Tempo de bancada por dia (minutos)</Label>
              <Input
                id="cap-diaria-min"
                type="number"
                min={30}
                step={10}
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
              <span className="text-xs text-muted-foreground">Padrão RN: America/Fortaleza.</span>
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
                    title={dia.nome}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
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

          <div className="flex justify-end">
            <Button type="submit" disabled={atualizarConfig.isPending}>
              <Save aria-hidden="true" className="size-4" />
              {atualizarConfig.isPending ? "Salvando..." : "Salvar capacidade"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// Tela de Catálogo de Serviços e Capacidade da Oficina (CSU12 / RN02 / RN05).
export function ServicosPage() {
  const { data: servicos = [], isLoading: carregandoServicos, isError: erroServicos } = useCatalogoServicos();
  const { data: configuracao, isLoading: carregandoConfig, isError: erroConfig } = useConfiguracaoOficina();
  const criarServico = useCriarServico();
  const atualizarServico = useAtualizarServico();
  const alternarAtivo = useAlternarAtivoServico();

  const [filtro, setFiltro] = useState<FiltroCatalogo>("todos");
  const [modalAberto, setModalAberto] = useState(false);
  const [form, setForm] = useState<ServicoFormState>(FORM_INICIAL);

  const servicosFiltrados = servicos.filter((servico) => {
    if (filtro === "ativos") return servico.ativo;
    if (filtro === "inativos") return !servico.ativo;
    return true;
  });

  function abrirCriacao() {
    setForm(FORM_INICIAL);
    setModalAberto(true);
  }

  function abrirEdicao(servico: Servico) {
    setForm({
      id: servico.id,
      nome: servico.nome,
      classificacao_tempo: servico.classificacao_tempo,
      duracao_minutos: String(servico.duracao_minutos),
      preco_base: String(servico.preco_base),
    });
    setModalAberto(true);
  }

  function handleMudarModalidade(novaModalidade: TipoTempo) {
    setForm((atual) => {
      const duracaoPadrao = novaModalidade === "rapido_40min" ? "40" : "240";
      const usaPadraoAnterior = atual.duracao_minutos === "40" || atual.duracao_minutos === "240";
      return {
        ...atual,
        classificacao_tempo: novaModalidade,
        duracao_minutos: !atual.id && usaPadraoAnterior ? duracaoPadrao : atual.duracao_minutos,
      };
    });
  }

  async function handleSalvarServico(event: React.FormEvent) {
    event.preventDefault();
    const duracao = Number.parseInt(form.duracao_minutos, 10);
    const precoTexto = form.preco_base.trim().replace(",", ".");
    const preco = precoTexto === "" ? 0 : Number.parseFloat(precoTexto);

    try {
      if (form.id) {
        await atualizarServico.mutateAsync({
          id: form.id,
          nome: form.nome,
          classificacao_tempo: form.classificacao_tempo,
          duracao_minutos: duracao,
          preco_base: preco,
        });
        toast.success("Serviço atualizado.");
      } else {
        await criarServico.mutateAsync({
          nome: form.nome,
          classificacao_tempo: form.classificacao_tempo,
          duracao_minutos: duracao,
          preco_base: preco,
        });
        toast.success("Serviço adicionado ao catálogo.");
      }
      setModalAberto(false);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível salvar o serviço.");
    }
  }

  async function handleAlternarAtivo(servico: Servico) {
    try {
      await alternarAtivo.mutateAsync({ id: servico.id, ativo: !servico.ativo });
      toast.success(
        servico.ativo
          ? `Serviço "${servico.nome}" desativado para novas OS.`
          : `Serviço "${servico.nome}" reativado no catálogo.`,
      );
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível atualizar o status do serviço.");
    }
  }

  const salvandoForm = criarServico.isPending || atualizarServico.isPending;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Catálogo de serviços (RN02)</CardTitle>
            <CardDescription>
              Cada serviço define a modalidade de triagem e a duração usada na agenda. Serviços já usados não
              são excluídos, apenas desativados.
            </CardDescription>
          </div>
          <Button type="button" onClick={abrirCriacao}>
            <Plus aria-hidden="true" className="size-4" />
            Novo serviço
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar serviços">
            {(
              [
                ["todos", `Todos (${servicos.length})`],
                ["ativos", `Ativos (${servicos.filter((s) => s.ativo).length})`],
                ["inativos", `Inativos (${servicos.filter((s) => !s.ativo).length})`],
              ] as const
            ).map(([valor, rotulo]) => (
              <Button
                key={valor}
                type="button"
                size="sm"
                variant={filtro === valor ? "default" : "outline"}
                onClick={() => setFiltro(valor)}
              >
                {rotulo}
              </Button>
            ))}
          </div>

          {carregandoServicos && (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando catálogo de serviços…
            </p>
          )}

          {erroServicos && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              Não foi possível carregar os serviços. Verifique sua conexão e sessão.
            </p>
          )}

          {!carregandoServicos && !erroServicos && servicosFiltrados.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Nenhum serviço encontrado neste filtro.
            </p>
          )}

          {!carregandoServicos && !erroServicos && servicosFiltrados.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Serviço</TableHead>
                  <TableHead>Modalidade (RN02)</TableHead>
                  <TableHead>Duração</TableHead>
                  <TableHead>Preço base</TableHead>
                  <TableHead>Situação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {servicosFiltrados.map((servico) => (
                  <TableRow key={servico.id} className={servico.ativo ? undefined : "opacity-65"}>
                    <TableCell className="font-medium text-ink">{servico.nome}</TableCell>
                    <TableCell>
                      <Badge
                        variant={servico.classificacao_tempo === "rapido_40min" ? "secondary" : "outline"}
                      >
                        {TIPO_TEMPO_LABEL[servico.classificacao_tempo]}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatarMinutos(servico.duracao_minutos)}</TableCell>
                    <TableCell>{formatarMoeda(servico.preco_base)}</TableCell>
                    <TableCell>
                      <Badge variant={servico.ativo ? "default" : "outline"}>
                        {servico.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => abrirEdicao(servico)}
                        >
                          <Pencil aria-hidden="true" className="size-3.5" />
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant={servico.ativo ? "ghost" : "secondary"}
                          size="sm"
                          disabled={alternarAtivo.isPending}
                          onClick={() => {
                            void handleAlternarAtivo(servico);
                          }}
                        >
                          <Power aria-hidden="true" className="size-3.5" />
                          {servico.ativo ? "Desativar" : "Reativar"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {carregandoConfig && (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando configuração da oficina…
        </p>
      )}
      {erroConfig && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          Não foi possível carregar a configuração de capacidade da oficina.
        </p>
      )}
      {configuracao && (
        <ConfiguracaoCapacidadeCard
          key={`${configuracao.atualizado_em}-${configuracao.capacidade_diaria_min}-${configuracao.limite_maquinas_simultaneas}`}
          config={configuracao}
        />
      )}

      <ConviteOperadoresCard />

      <Dialog open={modalAberto} onOpenChange={setModalAberto}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar serviço" : "Novo serviço do catálogo"}</DialogTitle>
            <DialogDescription>
              A modalidade define a triagem obrigatória (RN02) e a duração estima a ocupação diária da
              bancada.
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-4" onSubmit={handleSalvarServico}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="servico-nome">Nome do serviço</Label>
              <Input
                id="servico-nome"
                value={form.nome}
                onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                placeholder="Ex.: Regulagem de ponto e tensão"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="servico-modalidade">Modalidade de triagem</Label>
              <select
                id="servico-modalidade"
                value={form.classificacao_tempo}
                onChange={(e) => handleMudarModalidade(e.target.value as TipoTempo)}
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                {TIPO_TEMPO.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {TIPO_TEMPO_LABEL[tipo]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="servico-duracao">Duração estimada (min)</Label>
                <Input
                  id="servico-duracao"
                  type="number"
                  min={5}
                  step={5}
                  value={form.duracao_minutos}
                  onChange={(e) => setForm((f) => ({ ...f, duracao_minutos: e.target.value }))}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="servico-preco">Preço base (R$)</Label>
                <Input
                  id="servico-preco"
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.preco_base}
                  onChange={(e) => setForm((f) => ({ ...f, preco_base: e.target.value }))}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalAberto(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={salvandoForm}>
                {salvandoForm ? "Salvando..." : form.id ? "Salvar alterações" : "Cadastrar serviço"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
