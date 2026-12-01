import { STATUS_OS_LABEL } from "@costuraos/shared";
import { CheckCircle2, FileText, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { StatusOSBadge } from "@/components/StatusOSBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { abrirLinkExterno } from "../../lib/abrirLinkExterno";
import { EnvioWhatsApp } from "./components/EnvioWhatsApp";
import { ListaOrdensOrcamento } from "./components/ListaOrdensOrcamento";
import { OrcamentoForm } from "./components/OrcamentoForm";
import type { DecisaoCliente, MensagemWhatsApp, OrdemParaOrcamento } from "./orcamento.model";
import type { OrcamentoFormValues } from "./orcamento.schema";
import {
  useMensagemWhatsApp,
  useOrcamentoDaOrdem,
  useOrdensParaOrcamento,
  useRegistrarDecisao,
  useRegistrarEnvioWhatsApp,
  useSalvarOrcamento,
} from "./useOrcamento";

// CSU06 — Emitir laudo e orçamento. A OS escolhida fica na URL (?os=<id>), para outras telas
// (a Bancada, por exemplo) poderem abrir esta já com a OS selecionada.
export function OrcamentoPage() {
  const ordensQuery = useOrdensParaOrcamento();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mensagem, setMensagem] = useState<string | null>(null);

  const selecionadaId = searchParams.get("os");
  const selecionada = ordensQuery.data?.find((ordem) => ordem.id === selecionadaId) ?? null;

  return (
    <section className="flex flex-col gap-5" aria-label="Laudo e orçamento">
      <p
        aria-live="polite"
        className={
          mensagem
            ? "flex items-center gap-2 rounded-xl border border-green/60 bg-green/15 px-4 py-3 text-sm font-medium text-green-text"
            : "sr-only"
        }
      >
        {mensagem && <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />}
        <span>{mensagem}</span>
      </p>

      {ordensQuery.isPending ? (
        <Carregando texto="Carregando as OS…" />
      ) : ordensQuery.isError ? (
        <ErroComRecarga
          texto={`Não foi possível carregar as OS. ${ordensQuery.error.message}`}
          onTentar={() => void ordensQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
          <ListaOrdensOrcamento ordens={ordensQuery.data} selecionadaId={selecionadaId} />

          {selecionada ? (
            <EditorOrcamento
              key={selecionada.id}
              ordem={selecionada}
              onConcluido={(texto, sairDaOrdem) => {
                setMensagem(texto);
                toast.success(texto);
                if (sairDaOrdem) setSearchParams({});
              }}
            />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                <FileText className="size-8 text-navy/45" aria-hidden="true" />
                <p className="text-sm font-medium text-navy">
                  {ordensQuery.data.length === 0
                    ? "Nenhuma OS em diagnóstico ou aguardando aprovação."
                    : selecionadaId
                      ? "Essa OS não está mais nesta etapa. Escolha outra na lista."
                      : "Escolha uma OS na lista para fazer o laudo e o orçamento."}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </section>
  );
}

interface EditorOrcamentoProps {
  ordem: OrdemParaOrcamento;
  mostrarEnvio?: boolean;
  onConcluido: (mensagem: string, sairDaOrdem: boolean) => void;
}

export function EditorOrcamento({ ordem, onConcluido, mostrarEnvio = true }: EditorOrcamentoProps) {
  const orcamentoQuery = useOrcamentoDaOrdem(ordem.id);
  const salvar = useSalvarOrcamento();
  const decidir = useRegistrarDecisao();
  const mensagemQuery = useMensagemWhatsApp(
    ordem.id,
    mostrarEnvio && ordem.status === "aguardando_aprovacao",
  );
  const registrarEnvio = useRegistrarEnvioWhatsApp();
  const [erroAoAbrir, setErroAoAbrir] = useState<string | null>(null);

  function handleSalvar(valores: OrcamentoFormValues) {
    const estavaEmDiagnostico = ordem.status === "diagnostico";
    salvar.mutate(
      { ordemId: ordem.id, ...valores },
      {
        onSuccess: () =>
          onConcluido(
            estavaEmDiagnostico
              ? `Orçamento da ${ordem.numero_os} salvo. A OS está aguardando a aprovação do cliente.`
              : `Orçamento da ${ordem.numero_os} atualizado.`,
            false,
          ),
      },
    );
  }

  function handleDecidir(decisao: DecisaoCliente) {
    decidir.mutate(
      { ordemId: ordem.id, decisao },
      {
        onSuccess: (registro) =>
          onConcluido(
            `${ordem.numero_os} ${decisao === "aprovado" ? "aprovada" : "recusada"}: foi para ${STATUS_OS_LABEL[registro.status_novo]}.`,
            true,
          ),
      },
    );
  }

  function handleEnviarWhatsApp(mensagem: MensagemWhatsApp) {
    setErroAoAbrir(null);
    // Abre no próprio clique (sem esperar nada antes), senão o navegador bloqueia a aba.
    abrirLinkExterno(mensagem.url).then(
      () => registrarEnvio.mutate(ordem.id),
      (erro: unknown) =>
        setErroAoAbrir(erro instanceof Error ? erro.message : "O WhatsApp não abriu. Tente de novo."),
    );
  }

  const erro =
    salvar.error ?? decidir.error ?? registrarEnvio.error ?? (erroAoAbrir ? new Error(erroAoAbrir) : null);

  return (
    <Card>
      <article aria-labelledby="ordem-titulo" className="flex flex-col gap-5">
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle id="ordem-titulo" className="font-mono text-lg font-bold text-navy">
              {ordem.numero_os}
            </CardTitle>
            <StatusOSBadge status={ordem.status} />
          </div>
          <CardDescription className="text-sm text-ink">
            <span className="font-semibold">{ordem.cliente_nome}</span>
            <span className="text-muted-foreground"> · {ordem.maquina}</span>
          </CardDescription>
          <p className="mt-1 rounded-lg border border-border bg-paper px-3 py-2 text-xs text-ink">
            <span className="font-semibold text-navy">Defeito relatado:</span> {ordem.defeito_relatado}
          </p>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          {erro && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800">
              Não foi possível concluir. {erro.message}
            </p>
          )}

          {orcamentoQuery.isPending ? (
            <Carregando texto="Carregando o orçamento…" />
          ) : orcamentoQuery.isError ? (
            <ErroComRecarga
              texto={`Não foi possível carregar o orçamento. ${orcamentoQuery.error.message}`}
              onTentar={() => void orcamentoQuery.refetch()}
            />
          ) : (
            <OrcamentoForm
              key={orcamentoQuery.dataUpdatedAt}
              ordem={ordem}
              orcamento={orcamentoQuery.data}
              salvando={salvar.isPending}
              registrandoDecisao={decidir.isPending}
              onSalvar={handleSalvar}
              onDecidir={handleDecidir}
              renderEnvio={
                mostrarEnvio
                  ? (temAlteracaoNaoSalva) => (
                      <EnvioWhatsApp
                        mensagem={mensagemQuery.data}
                        erroAoCarregar={mensagemQuery.error?.message ?? null}
                        bloqueado={temAlteracaoNaoSalva}
                        enviado={registrarEnvio.isSuccess}
                        onEnviar={handleEnviarWhatsApp}
                      />
                    )
                  : undefined
              }
            />
          )}
        </CardContent>
      </article>
    </Card>
  );
}

function Carregando({ texto }: { texto: string }) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <LoaderCircle className="size-5 animate-spin text-navy motion-reduce:animate-none" aria-hidden="true" />
      {texto}
    </p>
  );
}

function ErroComRecarga({ texto, onTentar }: { texto: string; onTentar: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm"
    >
      <p className="text-red-800">{texto}</p>
      <Button type="button" size="sm" onClick={onTentar}>
        Tentar de novo
      </Button>
    </div>
  );
}
