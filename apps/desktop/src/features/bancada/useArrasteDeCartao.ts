import type { StatusOS } from "@costuraos/shared";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  COLUNAS_BANCADA_SIMPLIFICADA,
  destinoDoArraste,
  type ColunaBancadaSimplificada,
  type OrdemNaBancada,
} from "./bancada.model";

export interface Ponto {
  x: number;
  y: number;
}

export interface SessaoArraste {
  ordem: OrdemNaBancada;
  colunaOrigem: ColunaBancadaSimplificada;
  origem: Ponto;
  ponteiro: Ponto;
  colunaAlvo: ColunaBancadaSimplificada | null;
  destino: StatusOS | null;
  colunasValidas: readonly ColunaBancadaSimplificada[];
}

interface OpcoesArraste {
  desabilitado: boolean;
  transicoesPermitidas: (status: StatusOS) => readonly StatusOS[];
  onSoltar: (ordem: OrdemNaBancada, novoStatus: StatusOS) => void;
  onSoltarFora: (ordem: OrdemNaBancada) => void;
}

// Distância mínima para um clique virar arraste.
const LIMIAR_PX = 6;

function colunaNoPonto(x: number, y: number): ColunaBancadaSimplificada | null {
  const alvo = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-coluna]");
  return (alvo?.dataset.coluna as ColunaBancadaSimplificada | undefined) ?? null;
}

// Arraste de cartão com mouse ou caneta. No toque, o gesto continua sendo a rolagem da coluna,
// e os botões do cartão fazem a mesma mudança.
export function useArrasteDeCartao({
  desabilitado,
  transicoesPermitidas,
  onSoltar,
  onSoltarFora,
}: OpcoesArraste) {
  const [sessao, setSessao] = useState<SessaoArraste | null>(null);
  const encerrarRef = useRef<(() => void) | null>(null);

  useEffect(() => () => encerrarRef.current?.(), []);

  const iniciar = useCallback(
    (evento: ReactPointerEvent<HTMLElement>, ordem: OrdemNaBancada, coluna: ColunaBancadaSimplificada) => {
      if (desabilitado || evento.button !== 0 || evento.pointerType === "touch") return;
      if ((evento.target as Element).closest("a,button,input,select,textarea")) return;

      evento.preventDefault();
      encerrarRef.current?.();

      const caixa = evento.currentTarget.getBoundingClientRect();
      const inicio = { x: evento.clientX, y: evento.clientY };
      const origem = { x: caixa.left + caixa.width / 2, y: caixa.top + caixa.height / 2 };
      const permitidas = transicoesPermitidas(ordem.status);
      const colunasValidas = COLUNAS_BANCADA_SIMPLIFICADA.filter(
        (candidata) => destinoDoArraste(candidata, permitidas) !== null,
      );
      let atual: SessaoArraste | null = null;

      const mover = (e: PointerEvent) => {
        if (!atual && Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) < LIMIAR_PX) return;
        const colunaAlvo = colunaNoPonto(e.clientX, e.clientY);
        atual = {
          ordem,
          colunaOrigem: coluna,
          origem,
          ponteiro: { x: e.clientX, y: e.clientY },
          colunaAlvo,
          destino: colunaAlvo ? destinoDoArraste(colunaAlvo, permitidas) : null,
          colunasValidas,
        };
        setSessao(atual);
      };

      const encerrar = () => {
        window.removeEventListener("pointermove", mover);
        window.removeEventListener("pointerup", soltar);
        window.removeEventListener("pointercancel", encerrar);
        window.removeEventListener("keydown", tecla);
        document.body.classList.remove("bancada-arrastando");
        encerrarRef.current = null;
        atual = null;
        setSessao(null);
      };

      const soltar = (e: PointerEvent) => {
        mover(e);
        const final = atual;
        encerrar();
        if (!final) return;
        if (final.destino) onSoltar(final.ordem, final.destino);
        else if (final.colunaAlvo && final.colunaAlvo !== final.colunaOrigem) onSoltarFora(final.ordem);
      };

      const tecla = (e: KeyboardEvent) => {
        if (e.key === "Escape") encerrar();
      };

      window.addEventListener("pointermove", mover);
      window.addEventListener("pointerup", soltar);
      window.addEventListener("pointercancel", encerrar);
      window.addEventListener("keydown", tecla);
      document.body.classList.add("bancada-arrastando");
      encerrarRef.current = encerrar;
    },
    [desabilitado, transicoesPermitidas, onSoltar, onSoltarFora],
  );

  return { sessao, iniciar };
}
