import { useState } from "react";
import { TIPO_TEMPO, type Servico, type TipoTempo } from "@costuraos/shared";
import { Pencil, Plus, Power } from "lucide-react";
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
import {
  useAlternarAtivoServico,
  useAtualizarServico,
  useCatalogoServicos,
  useConfiguracaoOficina,
  useCriarServico,
} from "./useServicos";

type FiltroCatalogo = "todos" | "ativos" | "inativos";

type UnidadeDuracao = "horas" | "dias" | "minutos";

interface ServicoFormState {
  id: string | null;
  nome: string;
  classificacao_tempo: TipoTempo;
  duracao: string;
  unidade: UnidadeDuracao;
  preco_base: string;
}

const FORM_INICIAL: ServicoFormState = {
  id: null,
  nome: "",
  classificacao_tempo: "rapido_40min",
  duracao: "1",
  unidade: "horas",
  preco_base: "",
};

export function ServicosPage() {
  const { data: servicos = [], isLoading: carregandoServicos, isError: erroServicos } = useCatalogoServicos();
  const { data: configuracao } = useConfiguracaoOficina();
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
    const jornada = configuracao?.capacidade_diaria_min;
    let unidade: UnidadeDuracao = "minutos";
    let duracao = servico.duracao_minutos;
    if (jornada && duracao % jornada === 0) {
      unidade = "dias";
      duracao /= jornada;
    } else if (duracao % 60 === 0) {
      unidade = "horas";
      duracao /= 60;
    }
    setForm({
      id: servico.id,
      nome: servico.nome,
      classificacao_tempo: servico.classificacao_tempo,
      duracao: String(duracao),
      unidade,
      preco_base: String(servico.preco_base),
    });
    setModalAberto(true);
  }

  async function handleSalvarServico(event: React.FormEvent) {
    event.preventDefault();
    const minutosPorUnidade = { horas: 60, minutos: 1, dias: configuracao?.capacidade_diaria_min };
    const fator = minutosPorUnidade[form.unidade];
    const duracao = Math.round(Number(form.duracao) * (fator ?? 0));
    if (!Number.isSafeInteger(duracao) || duracao < 1 || duracao > 2147483647) {
      toast.error("Informe uma duração válida de pelo menos um minuto.");
      return;
    }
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
            <CardTitle>Catálogo de serviços</CardTitle>
            <CardDescription>
              Cada serviço define o tipo e a duração usada na agenda. Serviços já utilizados são apenas
              desativados para manter o histórico.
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
                  <TableHead>Tipo</TableHead>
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
                        {servico.classificacao_tempo === "rapido_40min" ? "Rápido" : "Complexo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {configuracao && servico.duracao_minutos % configuracao.capacidade_diaria_min === 0
                        ? Intl.NumberFormat("pt-BR", {
                            style: "unit",
                            unit: "day",
                            unitDisplay: "long",
                          }).format(servico.duracao_minutos / configuracao.capacidade_diaria_min)
                        : formatarMinutos(servico.duracao_minutos)}
                    </TableCell>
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

      <Dialog open={modalAberto} onOpenChange={setModalAberto}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar serviço" : "Novo serviço do catálogo"}</DialogTitle>
            <DialogDescription>A duração e o preço serão usados na abertura do pedido.</DialogDescription>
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
              <Label htmlFor="servico-modalidade">Tipo de serviço</Label>
              <select
                id="servico-modalidade"
                value={form.classificacao_tempo}
                onChange={(e) => setForm((f) => ({ ...f, classificacao_tempo: e.target.value as TipoTempo }))}
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                {TIPO_TEMPO.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {tipo === "rapido_40min" ? "Rápido" : "Complexo"}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="servico-duracao">Duração</Label>
                <Input
                  id="servico-duracao"
                  type="number"
                  min="0.000001"
                  step="any"
                  value={form.duracao}
                  onChange={(e) => setForm((f) => ({ ...f, duracao: e.target.value }))}
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="servico-unidade">Unidade de tempo</Label>
                <select
                  id="servico-unidade"
                  className="h-9 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-ring"
                  value={form.unidade}
                  onChange={(e) => setForm((f) => ({ ...f, unidade: e.target.value as UnidadeDuracao }))}
                >
                  <option value="horas">Horas</option>
                  <option value="dias" disabled={!configuracao}>
                    Dias de trabalho
                  </option>
                  <option value="minutos">Minutos</option>
                </select>
              </div>
              {form.unidade === "dias" && configuracao && (
                <p className="col-span-2 text-xs text-muted-foreground">
                  Cada dia corresponde a {formatarMinutos(configuracao.capacidade_diaria_min)} de bancada.
                </p>
              )}
              <div className="col-span-2 flex flex-col gap-1.5">
                <Label htmlFor="servico-preco">Preço base (R$)</Label>
                <Input
                  id="servico-preco"
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="0,00"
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
