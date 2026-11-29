import { useState } from "react";
import { TIPO_MAQUINA, TIPO_MAQUINA_LABEL, type TipoMaquina } from "@costuraos/shared";
import { ClipboardPlus, History, Pencil, Plus, RefreshCw, Search } from "lucide-react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { StatusOSBadge } from "@/components/StatusOSBadge";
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
import { Textarea } from "@/components/ui/textarea";
import { formatarData, formatarMoeda } from "@/features/entrega/entrega.model";
import { AbrirServicoDialog } from "@/features/ordens/components/AbrirServicoDialog";
import type { MaquinaComCliente } from "./maquinas.gateway";
import {
  useAtualizarMaquina,
  useClientesOpcoesMaquina,
  useCriarMaquina,
  useHistoricoMaquina,
  useMaquinas,
} from "./useMaquinas";

interface MaquinaFormState {
  id: string | null;
  cliente_id: string;
  tipo_maquina: TipoMaquina;
  marca: string;
  modelo: string;
  numero_serie: string;
  estado_conservacao: string;
}

const FORM_VAZIO: MaquinaFormState = {
  id: null,
  cliente_id: "",
  tipo_maquina: "domestica_mecanica",
  marca: "",
  modelo: "",
  numero_serie: "",
  estado_conservacao: "",
};

// Tela de Máquinas e Histórico por Número de Série (CSU02, RF03, RF14).
export function MaquinasPage() {
  const [searchParams] = useSearchParams();
  const [termo, setTermo] = useState(() => searchParams.get("busca") ?? "");
  const [modalFormAberto, setModalFormAberto] = useState(false);
  const [form, setForm] = useState<MaquinaFormState>(FORM_VAZIO);
  const [maquinaHistorico, setMaquinaHistorico] = useState<MaquinaComCliente | null>(null);
  const [servicoAlvo, setServicoAlvo] = useState<{ clienteId: string; equipamentoId: string } | null>(null);

  const { data: maquinas = [], isLoading, isError, isFetching, refetch } = useMaquinas(termo);
  const { data: clientes = [] } = useClientesOpcoesMaquina();
  const { data: historico = [], isLoading: carregandoHistorico } = useHistoricoMaquina(
    maquinaHistorico?.id ?? null,
  );
  const criarMaquina = useCriarMaquina();
  const atualizarMaquina = useAtualizarMaquina();

  function abrirCadastro() {
    setForm({ ...FORM_VAZIO, cliente_id: clientes[0]?.id ?? "" });
    setModalFormAberto(true);
  }

  function abrirEdicao(maquina: MaquinaComCliente) {
    setForm({
      id: maquina.id,
      cliente_id: maquina.cliente_id,
      tipo_maquina: maquina.tipo_maquina,
      marca: maquina.marca,
      modelo: maquina.modelo,
      numero_serie: maquina.numero_serie ?? "",
      estado_conservacao: maquina.estado_conservacao ?? "",
    });
    setModalFormAberto(true);
  }

  async function handleSalvar(event: React.FormEvent) {
    event.preventDefault();
    const payload = {
      cliente_id: form.cliente_id,
      tipo_maquina: form.tipo_maquina,
      marca: form.marca,
      modelo: form.modelo,
      numero_serie: form.numero_serie || null,
      estado_conservacao: form.estado_conservacao || null,
    };

    try {
      if (form.id) {
        await atualizarMaquina.mutateAsync({ id: form.id, input: payload });
        toast.success("Dados da máquina atualizados.");
      } else {
        await criarMaquina.mutateAsync(payload);
        toast.success("Máquina cadastrada com sucesso.");
      }
      setModalFormAberto(false);
    } catch (erro) {
      toast.error(erro instanceof Error ? erro.message : "Não foi possível salvar a máquina.");
    }
  }

  const salvando = criarMaquina.isPending || atualizarMaquina.isPending;

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Máquinas cadastradas</CardTitle>
            <CardDescription>
              Pesquise por número de série, marca, modelo ou cliente para ver o histórico ou abrir um serviço.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
              Atualizar
            </Button>
            <Button type="button" onClick={abrirCadastro}>
              <Plus aria-hidden="true" className="size-4" />
              Nova máquina
            </Button>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={termo}
              onChange={(e) => setTermo(e.target.value)}
              placeholder="Buscar por nº de série (ex.: BR-JX-55021), marca, modelo ou cliente…"
              aria-label="Buscar máquina"
              className="pl-9"
            />
          </div>

          {isLoading && (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando máquinas…
            </p>
          )}
          {isError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <span>Não foi possível carregar as máquinas. Confira sua sessão.</span>
              <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}
          {!isLoading && !isError && maquinas.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Nenhuma máquina encontrada para a busca atual.
            </p>
          )}

          {!isLoading && !isError && maquinas.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Máquina</TableHead>
                  <TableHead>Nº de série</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Conservação</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {maquinas.map((maquina) => (
                  <TableRow key={maquina.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-ink">
                          {maquina.marca} {maquina.modelo}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {TIPO_MAQUINA_LABEL[maquina.tipo_maquina]}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {maquina.numero_serie ? (
                        <Badge variant="outline" className="font-mono text-xs">
                          {maquina.numero_serie}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">Não informado</span>
                      )}
                    </TableCell>
                    <TableCell>{maquina.cliente_nome}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {maquina.estado_conservacao ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setMaquinaHistorico(maquina)}
                        >
                          <History aria-hidden="true" className="size-3.5" />
                          Histórico
                        </Button>
                        <Button type="button" variant="ghost" size="sm" onClick={() => abrirEdicao(maquina)}>
                          <Pencil aria-hidden="true" className="size-3.5" />
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setServicoAlvo({
                              clienteId: maquina.cliente_id,
                              equipamentoId: maquina.id,
                            })
                          }
                        >
                          <ClipboardPlus aria-hidden="true" className="size-3.5" />
                          Abrir Serviço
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

      {/* Modal de cadastro/edição de máquina */}
      <Dialog open={modalFormAberto} onOpenChange={setModalFormAberto}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{form.id ? "Editar máquina" : "Cadastrar máquina"}</DialogTitle>
            <DialogDescription>
              Vincule o equipamento ao cliente. O número de série permite rastrear todo o histórico de
              consertos.
            </DialogDescription>
          </DialogHeader>

          <form className="flex flex-col gap-4" onSubmit={handleSalvar}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maquina-cliente">Cliente</Label>
              <select
                id="maquina-cliente"
                value={form.cliente_id}
                onChange={(e) => setForm((f) => ({ ...f, cliente_id: e.target.value }))}
                required
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                <option value="">Selecione um cliente…</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maquina-tipo">Tipo de máquina</Label>
              <select
                id="maquina-tipo"
                value={form.tipo_maquina}
                onChange={(e) => setForm((f) => ({ ...f, tipo_maquina: e.target.value as TipoMaquina }))}
                className="h-9 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                {TIPO_MAQUINA.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {TIPO_MAQUINA_LABEL[tipo]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="maquina-marca">Marca</Label>
                <Input
                  id="maquina-marca"
                  value={form.marca}
                  onChange={(e) => setForm((f) => ({ ...f, marca: e.target.value }))}
                  placeholder="Ex.: Singer, Brother, Jack"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="maquina-modelo">Modelo</Label>
                <Input
                  id="maquina-modelo"
                  value={form.modelo}
                  onChange={(e) => setForm((f) => ({ ...f, modelo: e.target.value }))}
                  placeholder="Ex.: Facilita Pro 2968"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maquina-serie">Número de série (opcional)</Label>
              <Input
                id="maquina-serie"
                value={form.numero_serie}
                onChange={(e) => setForm((f) => ({ ...f, numero_serie: e.target.value }))}
                placeholder="Ex.: BR-JX-55021"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maquina-conservacao">Estado de conservação (opcional)</Label>
              <Textarea
                id="maquina-conservacao"
                rows={2}
                value={form.estado_conservacao}
                onChange={(e) => setForm((f) => ({ ...f, estado_conservacao: e.target.value }))}
                placeholder="Ex.: Pintura gasta na base, risco leve na tampa."
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalFormAberto(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : form.id ? "Salvar alterações" : "Cadastrar máquina"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de histórico por máquina (RF14) */}
      <Dialog
        open={Boolean(maquinaHistorico)}
        onOpenChange={(aberto) => {
          if (!aberto) setMaquinaHistorico(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Histórico de manutenções · {maquinaHistorico?.marca} {maquinaHistorico?.modelo}
            </DialogTitle>
            <DialogDescription>
              Cliente: {maquinaHistorico?.cliente_nome}
              {maquinaHistorico?.numero_serie ? ` · Série: ${maquinaHistorico.numero_serie}` : ""}
            </DialogDescription>
          </DialogHeader>

          {carregandoHistorico && (
            <p role="status" className="text-sm text-muted-foreground">
              Buscando histórico da máquina…
            </p>
          )}

          {!carregandoHistorico && historico.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Esta máquina ainda não possui ordens de serviço registradas.
            </p>
          )}

          {!carregandoHistorico && historico.length > 0 && (
            <ul className="flex flex-col gap-3">
              {historico.map((os) => (
                <li
                  key={os.id}
                  className="flex flex-col gap-2 rounded-lg border border-border bg-paper p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-navy">{os.numero_os}</span>
                      <StatusOSBadge status={os.status} />
                    </div>
                    <span className="text-xs text-muted-foreground">
                      Entrada: {formatarData(os.data_entrada) ?? os.data_entrada}
                      {os.data_conclusao ? ` · Conclusão: ${formatarData(os.data_conclusao)}` : ""}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    <strong className="text-ink">Serviço:</strong> {os.servico_nome}
                  </p>
                  <p className="text-xs text-ink">
                    <strong>Defeito relatado:</strong> {os.defeito_relatado}
                  </p>
                  {os.laudo_tecnico && (
                    <p className="text-xs text-ink">
                      <strong>Laudo técnico:</strong> {os.laudo_tecnico}
                    </p>
                  )}

                  {os.itens.length > 0 && (
                    <div className="mt-1 rounded border border-border bg-white p-2.5 text-xs">
                      <p className="mb-1 font-semibold text-navy">Serviços e peças registrados</p>
                      <ul className="flex flex-col gap-0.5">
                        {os.itens.map((item, idx) => (
                          <li key={`${os.id}-${idx}`} className="flex justify-between gap-2">
                            <span>
                              [{item.tipo === "servico" ? "Serviço" : "Peça"}] {item.descricao} (
                              {item.quantidade}
                              x)
                            </span>
                            <span className="font-medium">{formatarMoeda(item.subtotal)}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-1.5 flex justify-between border-t border-border pt-1.5 font-semibold text-navy">
                        <span>Total</span>
                        <span>{formatarMoeda(os.valor_total)}</span>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>

      <AbrirServicoDialog
        open={servicoAlvo !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setServicoAlvo(null);
        }}
        clienteIdInicial={servicoAlvo?.clienteId}
        equipamentoIdInicial={servicoAlvo?.equipamentoId}
      />
    </div>
  );
}
