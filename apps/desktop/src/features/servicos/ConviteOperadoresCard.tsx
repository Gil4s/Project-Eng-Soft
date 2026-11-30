import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, RefreshCw, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabaseClient, isSupabaseConfigured } from "@/infrastructure/supabase";

interface ConviteStatus {
  ativo: boolean;
  rotulo: string;
  atualizado_em: string;
}

async function fetchConviteStatus(): Promise<ConviteStatus | null> {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await getSupabaseClient().rpc("status_convite_cadastro");
  if (error) throw new Error(error.message);
  const rows = Array.isArray(data) ? (data as ConviteStatus[]) : [];
  return rows[0] ?? null;
}

async function atualizarConvite(params: { codigo: string; rotulo: string }): Promise<string> {
  const { data, error } = await getSupabaseClient().rpc("definir_convite_cadastro", {
    p_novo_codigo: params.codigo,
    p_rotulo: params.rotulo,
  });
  if (error) throw new Error(error.message);
  return String(data ?? "");
}

function formatarDataConvite(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Permite ao gestor da oficina consultar e trocar o código de convite exigido no `/cadastro`. */
export function ConviteOperadoresCard() {
  const qc = useQueryClient();
  const [novoCodigo, setNovoCodigo] = useState("");
  const [rotulo, setRotulo] = useState("Convite da oficina");

  const statusQuery = useQuery({
    queryKey: ["servicos", "convite-cadastro"],
    queryFn: fetchConviteStatus,
    enabled: isSupabaseConfigured(),
  });

  const salvarMutation = useMutation({
    mutationFn: atualizarConvite,
    onSuccess: () => {
      setNovoCodigo("");
      void qc.invalidateQueries({ queryKey: ["servicos", "convite-cadastro"] });
      toast.success("Código de convite da oficina atualizado.");
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Não foi possível atualizar o convite.");
    },
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const limpo = novoCodigo.trim().toUpperCase();
    if (limpo.length < 6) {
      toast.error("Informe um código com pelo menos 6 caracteres.");
      return;
    }
    salvarMutation.mutate({ codigo: limpo, rotulo: rotulo.trim() || "Convite da oficina" });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="size-4 text-navy" aria-hidden="true" />
            Convite para novos operadores
          </CardTitle>
          {statusQuery.data?.ativo && (
            <Badge variant="outline" className="border-green/50 bg-accent text-green-text">
              <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
              Convite ativo
            </Badge>
          )}
        </div>
        <CardDescription>
          Quem cria conta pela tela de cadastro precisa informar este código. O código é guardado com hash no
          banco e nunca é exibido em texto aberto.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {statusQuery.isSuccess && !statusQuery.data && (
          <p
            role="status"
            className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
          >
            Nenhum convite ativo: ninguém consegue criar conta. Defina um código novo e passe somente à equipe
            da oficina.
          </p>
        )}

        {statusQuery.data && (
          <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
            <span className="font-semibold text-ink">{statusQuery.data.rotulo}</span> · atualizado em{" "}
            <span className="font-mono text-navy">{formatarDataConvite(statusQuery.data.atualizado_em)}</span>
          </div>
        )}

        <form className="grid grid-cols-1 gap-3 sm:grid-cols-3" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="convite-novo-codigo">Novo código de convite</Label>
            <Input
              id="convite-novo-codigo"
              type="text"
              value={novoCodigo}
              onChange={(e) => setNovoCodigo(e.target.value.toUpperCase())}
              placeholder="Ex.: OFICINA-2026"
              className="font-mono uppercase"
              minLength={6}
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="convite-rotulo">Identificação</Label>
            <Input
              id="convite-rotulo"
              type="text"
              value={rotulo}
              onChange={(e) => setRotulo(e.target.value)}
              placeholder="Ex.: Equipe balcão 2026"
            />
          </div>

          <div className="flex items-end">
            <Button type="submit" className="w-full" disabled={salvarMutation.isPending}>
              <RefreshCw
                className={salvarMutation.isPending ? "size-4 animate-spin" : "size-4"}
                aria-hidden="true"
              />
              {salvarMutation.isPending ? "Salvando…" : "Atualizar código"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
