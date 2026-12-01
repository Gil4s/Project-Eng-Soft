import { useState } from "react";
import { TIPO_MAQUINA_LABEL } from "@costuraos/shared";
import { ClipboardPlus, History, Pencil, Plus, RefreshCw, Search } from "lucide-react";
import { useSearchParams } from "react-router";
import { StatusOSBadge } from "@/components/StatusOSBadge";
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatarData, formatarMoeda } from "@/features/entrega/entrega.model";
import { AbrirServicoDialog } from "@/features/ordens/components/AbrirServicoDialog";
import type { MaquinaComCliente } from "./maquinas.gateway";
import { useHistoricoMaquina, useMaquinas } from "./useMaquinas";

import { MaquinaCadastroDialog } from "./MaquinaCadastroDialog";
import { descricaoDaMaquina } from "./machineDescription";

// Tela de Máquinas e Histórico por Número de Série (CSU02, RF03, RF14).
export function MaquinasPage() {
  const [searchParams] = useSearchParams();
  const [termo, setTermo] = useState(() => searchParams.get("busca") ?? "");
  const [modalFormAberto, setModalFormAberto] = useState(false);
  const [maquinaEdicao, setMaquinaEdicao] = useState<MaquinaComCliente | null>(null);
  const [maquinaHistorico, setMaquinaHistorico] = useState<MaquinaComCliente | null>(null);
  const [servicoAlvo, setServicoAlvo] = useState<{ clienteId: string; equipamentoId: string } | null>(null);

  const { data: maquinas = [], isLoading, isError, isFetching, refetch } = useMaquinas(termo);
  const { data: historico = [], isLoading: carregandoHistorico } = useHistoricoMaquina(
    maquinaHistorico?.id ?? null,
  );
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
            <Button
              type="button"
              onClick={() => {
                setMaquinaEdicao(null);
                setModalFormAberto(true);
              }}
            >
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
                  <TableHead>Cliente</TableHead>
                  <TableHead>Descrição</TableHead>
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
                    <TableCell>{maquina.cliente_nome}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {descricaoDaMaquina(maquina) || "—"}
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
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setMaquinaEdicao(maquina);
                            setModalFormAberto(true);
                          }}
                        >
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

      <MaquinaCadastroDialog
        open={modalFormAberto}
        onOpenChange={setModalFormAberto}
        maquina={maquinaEdicao}
      />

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
