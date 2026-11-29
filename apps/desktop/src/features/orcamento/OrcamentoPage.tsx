import { STATUS_OS_LABEL } from "@costuraos/shared";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router";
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
    <section className="flex flex-col gap-6" aria-labelledby="orcamento-titulo">
      <header className="flex flex-col gap-1">
        <h1 id="orcamento-titulo" className="text-2xl font-bold text-navy">
          Laudo e orçamento
        </h1>
        <p className="text-ink/80">Registre o diagnóstico, monte o orçamento e anote a decisão do cliente.</p>
      </header>

      <p aria-live="polite" className={mensagem ? "rounded-md bg-green/20 p-3 text-green-text" : "sr-only"}>
        {mensagem}
      </p>

      {ordensQuery.isPending ? (
        <Carregando texto="Carregando as OS…" />
      ) : ordensQuery.isError ? (
        <ErroComRecarga
          texto={`Não foi possível carregar as OS. ${ordensQuery.error.message}`}
          onTentar={() => void ordensQuery.refetch()}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <ListaOrdensOrcamento ordens={ordensQuery.data} selecionadaId={selecionadaId} />

          {selecionada ? (
            <EditorOrcamento
              key={selecionada.id}
              ordem={selecionada}
              onConcluido={(texto, sairDaOrdem) => {
                setMensagem(texto);
                if (sairDaOrdem) setSearchParams({});
              }}
            />
          ) : (
            <p className="rounded-md border border-dashed border-ink/20 p-6 text-center text-ink/70">
              {ordensQuery.data.length === 0
                ? "Nenhuma OS em diagnóstico ou aguardando aprovação."
                : selecionadaId
                  ? "Essa OS não está mais nesta etapa. Escolha outra na lista."
                  : "Escolha uma OS na lista para fazer o laudo e o orçamento."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

interface EditorOrcamentoProps {
  ordem: OrdemParaOrcamento;
  onConcluido: (mensagem: string, sairDaOrdem: boolean) => void;
}

function EditorOrcamento({ ordem, onConcluido }: EditorOrcamentoProps) {
  const orcamentoQuery = useOrcamentoDaOrdem(ordem.id);
  const salvar = useSalvarOrcamento();
  const decidir = useRegistrarDecisao();
  const mensagemQuery = useMensagemWhatsApp(ordem.id, ordem.status === "aguardando_aprovacao");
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
    <article
      aria-labelledby="ordem-titulo"
      className="flex flex-col gap-6 rounded-lg border border-ink/10 bg-white p-6"
    >
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="ordem-titulo" className="text-xl font-bold text-navy">
            {ordem.numero_os}
          </h2>
          <span className="rounded bg-navy/10 px-2 py-0.5 text-sm text-navy">
            {STATUS_OS_LABEL[ordem.status]}
          </span>
        </div>
        <p>
          <span className="font-medium">{ordem.cliente_nome}</span>
          <span className="text-ink/70"> · {ordem.maquina}</span>
        </p>
        <p className="text-sm">
          <span className="font-medium">Defeito relatado:</span> {ordem.defeito_relatado}
        </p>
      </header>

      {erro && (
        <p role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800">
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
          // Recria o formulário quando o orçamento salvo muda (depois de salvar).
          key={orcamentoQuery.dataUpdatedAt}
          ordem={ordem}
          orcamento={orcamentoQuery.data}
          salvando={salvar.isPending}
          registrandoDecisao={decidir.isPending}
          onSalvar={handleSalvar}
          onDecidir={handleDecidir}
          renderEnvio={(temAlteracaoNaoSalva) => (
            <EnvioWhatsApp
              mensagem={mensagemQuery.data}
              erroAoCarregar={mensagemQuery.error?.message ?? null}
              bloqueado={temAlteracaoNaoSalva}
              enviado={registrarEnvio.isSuccess}
              onEnviar={handleEnviarWhatsApp}
            />
          )}
        />
      )}
    </article>
  );
}

function Carregando({ texto }: { texto: string }) {
  return (
    <p className="flex items-center gap-2 text-ink/70" role="status">
      <LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      {texto}
    </p>
  );
}

function ErroComRecarga({ texto, onTentar }: { texto: string; onTentar: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-2 rounded-md border border-red-300 bg-red-50 p-4"
    >
      <p className="text-red-800">{texto}</p>
      <button
        type="button"
        onClick={onTentar}
        className="rounded bg-navy px-3 py-1.5 text-paper hover:bg-navy/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
      >
        Tentar de novo
      </button>
    </div>
  );
}
