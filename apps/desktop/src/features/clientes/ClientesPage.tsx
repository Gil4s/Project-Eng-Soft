import type { Cliente } from "@costuraos/shared";
import { useQuery } from "@tanstack/react-query";
import { ClipboardPlus, MapPin, Pencil, Plus, RefreshCw, Search, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCpfCnpj, formatPhone } from "@/lib/format";
import { AbrirServicoDialog } from "@/features/ordens/components/AbrirServicoDialog";
import { ClienteForm } from "./ClienteForm";
import { searchClientes } from "./clientesApi";

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

// Tela de Clientes (CSU01, RF02): busca sem duplicidade, cadastro/edição e atalhos para Máquinas e Abrir OS.
export function ClientesPage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [clienteParaServico, setClienteParaServico] = useState<string | null>(null);
  const debouncedTerm = useDebouncedValue(term, 250);

  const {
    data: clientes = [],
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["clientes", debouncedTerm],
    queryFn: () => searchClientes(debouncedTerm),
  });

  function abrirNovo() {
    setClienteEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(cliente: Cliente) {
    setClienteEditando(cliente);
    setModalAberto(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Clientes</CardTitle>
            <CardDescription>
              Busque por nome, WhatsApp, telefone ou CPF/CNPJ antes de cadastrar.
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
            <Button type="button" onClick={abrirNovo}>
              <Plus aria-hidden="true" className="size-4" />
              Novo cliente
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
              placeholder="Buscar por nome, celular/WhatsApp ou CPF/CNPJ…"
              aria-label="Buscar cliente"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              className="pl-9"
            />
          </div>

          {isPending && (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando clientes…
            </p>
          )}

          {isError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <span>Não foi possível carregar os clientes. Confira sua conexão e sessão.</span>
              <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}

          {!isPending && !isError && clientes.length === 0 && (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
              <p className="text-sm font-medium text-navy">Nenhum cliente encontrado.</p>
              <p className="text-xs text-muted-foreground">
                {term.trim()
                  ? "Tente outro termo ou cadastre este cliente agora."
                  : "Cadastre o primeiro cliente para vincular máquinas e abrir ordens de serviço."}
              </p>
              <Button type="button" size="sm" variant="secondary" onClick={abrirNovo} className="mt-1">
                <Plus aria-hidden="true" className="size-3.5" />
                Cadastrar cliente
              </Button>
            </div>
          )}

          {!isPending && !isError && clientes.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>WhatsApp</TableHead>
                  <TableHead>CPF / CNPJ</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientes.map((cliente) => (
                  <TableRow key={cliente.id}>
                    <TableCell className="whitespace-normal">
                      <div className="flex flex-col">
                        <span className="font-medium text-ink">{cliente.nome}</span>
                        {cliente.endereco && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin aria-hidden="true" className="size-3 shrink-0" />
                            <span className="max-w-xs truncate">{cliente.endereco}</span>
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-xs font-normal">
                        {formatPhone(cliente.whatsapp || cliente.telefone)}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {cliente.cpf_cnpj ? formatCpfCnpj(cliente.cpf_cnpj) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button type="button" variant="ghost" size="sm" onClick={() => abrirEdicao(cliente)}>
                          <Pencil aria-hidden="true" className="size-3.5" />
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/maquinas?busca=${encodeURIComponent(cliente.nome)}`)}
                        >
                          <Wrench aria-hidden="true" className="size-3.5" />
                          Máquinas
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setClienteParaServico(cliente.id)}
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

      <Dialog
        open={modalAberto}
        onOpenChange={(aberto) => {
          setModalAberto(aberto);
          if (!aberto) setClienteEditando(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{clienteEditando ? "Editar cliente" : "Novo cliente"}</DialogTitle>
            <DialogDescription>
              Os 4 últimos dígitos do WhatsApp permitem ao cliente acompanhar o conserto pelo portal online.
            </DialogDescription>
          </DialogHeader>

          <ClienteForm
            key={clienteEditando?.id ?? "novo"}
            clienteInicial={clienteEditando}
            onSaved={() => {
              setModalAberto(false);
              setClienteEditando(null);
            }}
            onCancel={() => {
              setModalAberto(false);
              setClienteEditando(null);
            }}
          />
        </DialogContent>
      </Dialog>

      <AbrirServicoDialog
        open={clienteParaServico !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setClienteParaServico(null);
        }}
        clienteIdInicial={clienteParaServico ?? undefined}
      />
    </div>
  );
}
