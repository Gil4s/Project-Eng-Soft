// QR Code SVG determinístico e offline para o ambiente Sandbox (RN08, RNF01 — zero CDN).
const TAMANHO_GRADE = 21;

function ehAreaFinder(linha: number, coluna: number): boolean {
  const topoEsquerda = linha < 8 && coluna < 8;
  const topoDireita = linha < 8 && coluna >= TAMANHO_GRADE - 8;
  const baseEsquerda = linha >= TAMANHO_GRADE - 8 && coluna < 8;
  return topoEsquerda || topoDireita || baseEsquerda;
}

function moduloFinderAtivo(linha: number, coluna: number): boolean {
  const localLinha = linha >= TAMANHO_GRADE - 8 ? linha - (TAMANHO_GRADE - 7) : linha;
  const localColuna = coluna >= TAMANHO_GRADE - 8 ? coluna - (TAMANHO_GRADE - 7) : coluna;

  if (localLinha < 0 || localLinha > 6 || localColuna < 0 || localColuna > 6) {
    return false;
  }
  const naBorda = localLinha === 0 || localLinha === 6 || localColuna === 0 || localColuna === 6;
  const noCentro = localLinha >= 2 && localLinha <= 4 && localColuna >= 2 && localColuna <= 4;
  return naBorda || noCentro;
}

function hashPayload(texto: string): number {
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i += 1) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface QrCodeSandboxSvgProps {
  payload: string;
  numeroOs: string;
}

export function QrCodeSandboxSvg({ payload, numeroOs }: QrCodeSandboxSvgProps) {
  const semente = hashPayload(payload);
  const celulas: { linha: number; coluna: number }[] = [];

  for (let linha = 0; linha < TAMANHO_GRADE; linha += 1) {
    for (let coluna = 0; coluna < TAMANHO_GRADE; coluna += 1) {
      if (ehAreaFinder(linha, coluna)) {
        if (moduloFinderAtivo(linha, coluna)) {
          celulas.push({ linha, coluna });
        }
        continue;
      }

      if (linha === 6 || coluna === 6) {
        if ((linha + coluna) % 2 === 0) {
          celulas.push({ linha, coluna });
        }
        continue;
      }

      const indice = linha * TAMANHO_GRADE + coluna;
      const charCode = payload.charCodeAt(indice % Math.max(payload.length, 1)) || 37;
      const valor = ((semente ^ (indice * 2654435761)) + charCode * 31) >>> 0;
      if ((valor & 1) === 1) {
        celulas.push({ linha, coluna });
      }
    }
  }

  return (
    <svg
      role="img"
      aria-label={`QR Code PIX Sandbox da ${numeroOs}`}
      viewBox={`0 0 ${TAMANHO_GRADE + 2} ${TAMANHO_GRADE + 2}`}
      className="size-40 shrink-0 rounded-xl border border-border bg-white p-2 shadow-xs"
    >
      <rect width={TAMANHO_GRADE + 2} height={TAMANHO_GRADE + 2} fill="#ffffff" />
      {celulas.map(({ linha, coluna }) => (
        <rect key={`${linha}-${coluna}`} x={coluna + 1} y={linha + 1} width={1} height={1} fill="#243e6a" />
      ))}
    </svg>
  );
}
