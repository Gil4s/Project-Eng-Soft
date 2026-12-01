import { createPortal } from "react-dom";
import { COLUNA_BANCADA_LABEL, motivoSemDestino } from "../bancada.model";
import type { SessaoArraste } from "../useArrasteDeCartao";
import "./RastroArraste.css";

const LARGURA_AVISO = 260;
const ALTURA_AVISO = 76;

// Rastro do arraste: mostra de onde o cartão está saindo e para onde está sendo levado.
export function RastroArraste({ sessao }: { sessao: SessaoArraste }) {
  const { origem, ponteiro, destino, colunaAlvo, ordem } = sessao;
  const valido = destino !== null;
  const distancia = Math.hypot(ponteiro.x - origem.x, ponteiro.y - origem.y);
  const elevacao = Math.min(150, Math.max(48, distancia * 0.24));
  const controle = {
    x: (origem.x + ponteiro.x) / 2,
    y: Math.max(14, Math.min(origem.y, ponteiro.y) - elevacao),
  };
  const curva = `M ${origem.x} ${origem.y} Q ${controle.x} ${controle.y} ${ponteiro.x} ${ponteiro.y}`;
  const esquerda = Math.min(ponteiro.x + 18, window.innerWidth - LARGURA_AVISO - 8);
  const topo = Math.min(ponteiro.y + 18, window.innerHeight - ALTURA_AVISO - 8);

  return createPortal(
    <>
      <svg className="rastro" data-valido={valido} aria-hidden="true" width="100%" height="100%">
        <defs>
          <linearGradient
            id="rastro-gradiente"
            gradientUnits="userSpaceOnUse"
            x1={origem.x}
            y1={origem.y}
            x2={ponteiro.x}
            y2={ponteiro.y}
          >
            <stop offset="0" className="rastro-cor-origem" />
            <stop offset="1" className="rastro-cor-destino" />
          </linearGradient>
        </defs>
        <path className="rastro-sombra" d={curva} />
        <path className="rastro-corpo" d={curva} pathLength={100} stroke="url(#rastro-gradiente)" />
        <path className="rastro-cometa-cauda" d={curva} pathLength={100} />
        <path className="rastro-cometa" d={curva} pathLength={100} />
        <circle className="rastro-origem" cx={origem.x} cy={origem.y} r="8" />
        {valido && <circle className="rastro-halo" cx={ponteiro.x} cy={ponteiro.y} r="17" />}
        <circle className="rastro-destino" cx={ponteiro.x} cy={ponteiro.y} r="8" />
      </svg>
      <div className="rastro-aviso" data-valido={valido} role="status" style={{ left: esquerda, top: topo }}>
        <span>
          {ordem.numero_os} · {ordem.cliente_nome}
        </span>
        <strong>
          {valido && colunaAlvo
            ? `Soltar em ${COLUNA_BANCADA_LABEL[colunaAlvo]}`
            : motivoSemDestino(ordem.status)}
        </strong>
      </div>
    </>,
    document.body,
  );
}
