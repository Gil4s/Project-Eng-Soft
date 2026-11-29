import { formatarReais, type TotaisOrcamento } from "../orcamento.model";

interface ResumoTotaisProps {
  totais: TotaisOrcamento;
}

export function ResumoTotais({ totais }: ResumoTotaisProps) {
  const linhas = [
    { rotulo: "Serviços (mão de obra)", valor: formatarReais(totais.valor_servicos) },
    { rotulo: "Peças", valor: formatarReais(totais.valor_pecas) },
    { rotulo: "Desconto", valor: `− ${formatarReais(totais.valor_desconto)}` },
  ];

  return (
    <dl aria-label="Totais do orçamento" className="flex flex-col gap-1 rounded-md bg-navy/5 p-4 text-sm">
      {linhas.map(({ rotulo, valor }) => (
        <div key={rotulo} className="flex justify-between gap-4">
          <dt className="text-ink/70">{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
      <div className="mt-1 flex justify-between gap-4 border-t border-ink/10 pt-2 text-base font-bold text-navy">
        <dt>Total</dt>
        <dd className={totais.valor_total < 0 ? "text-red-700" : undefined}>
          {formatarReais(totais.valor_total)}
        </dd>
      </div>
    </dl>
  );
}
