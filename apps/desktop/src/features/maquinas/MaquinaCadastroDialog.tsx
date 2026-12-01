import { useState, type FormEvent } from "react";
import { TIPO_MAQUINA, TIPO_MAQUINA_LABEL, type Equipamento, type TipoMaquina } from "@costuraos/shared";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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

import { Textarea } from "@/components/ui/textarea";
import { useAtualizarMaquina, useCriarMaquina, useClientesOpcoesMaquina } from "./useMaquinas";
import { descricaoDaMaquina, serieDaDescricao } from "./machineDescription";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clienteId?: string;
  maquina?: Equipamento | null;
  onSaved?: (maquina: Equipamento) => void;
}

export function MaquinaCadastroDialog(props: Props) {
  return props.open ? (
    <MaquinaEditor key={props.maquina?.id ?? props.clienteId ?? "nova"} {...props} />
  ) : null;
}

function MaquinaEditor({ onOpenChange, clienteId, maquina, onSaved }: Props) {
  const { data: clientes = [], isError: erroClientes } = useClientesOpcoesMaquina(!clienteId);
  const criar = useCriarMaquina();
  const atualizar = useAtualizarMaquina();
  const salvando = criar.isPending || atualizar.isPending;
  const [erro, setErro] = useState("");
  const [form, setForm] = useState({
    cliente_id: clienteId ?? maquina?.cliente_id ?? "",
    tipo_maquina: maquina?.tipo_maquina ?? ("domestica_mecanica" as TipoMaquina),
    marca: maquina?.marca ?? "",
    modelo: maquina?.modelo ?? "",
    descricao: maquina ? descricaoDaMaquina(maquina) : "",
  });
  const proprietario = form.cliente_id || (clientes.length === 1 ? clientes[0].id : "");

  async function handleSalvar(event: FormEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (salvando) return;
    setErro("");
    const payload = {
      cliente_id: proprietario,
      tipo_maquina: form.tipo_maquina,
      marca: form.marca,
      modelo: form.modelo,
      numero_serie: serieDaDescricao(form.descricao),
      estado_conservacao: form.descricao.trim() || null,
    };
    try {
      const salva = maquina
        ? await atualizar.mutateAsync({ id: maquina.id, input: payload })
        : await criar.mutateAsync(payload);
      toast.success(maquina ? "Dados da máquina atualizados." : "Máquina cadastrada.");
      onSaved?.(salva);
      onOpenChange(false);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível salvar a máquina.");
    }
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{maquina?.id ? "Editar máquina" : "Cadastrar máquina"}</DialogTitle>
          <DialogDescription>Informe a marca e o modelo para identificar a máquina.</DialogDescription>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={handleSalvar}>
          {!clienteId && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="maquina-cliente">Cliente</Label>
              {erroClientes && (
                <p role="alert">Não foi possível carregar os clientes. Feche e tente novamente.</p>
              )}
              <select
                id="maquina-cliente"
                value={proprietario}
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
          )}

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
            <Label htmlFor="maquina-conservacao">Descrição da máquina (opcional)</Label>
            <Textarea
              id="maquina-conservacao"
              rows={2}
              value={form.descricao}
              onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
              placeholder={"Número de série: …\nObservações sobre a máquina"}
            />
          </div>

          {erro && (
            <p role="alert" className="text-sm text-red-800">
              {erro}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : maquina?.id ? "Salvar alterações" : "Cadastrar máquina"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
