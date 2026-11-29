import { describe, expect, it } from "vitest";
import {
  getRecentReleaseNotes,
  parseReleaseNotes,
  shouldShowWhatsNew,
  summarizeReleaseItem,
} from "./releaseNotes";

const SAMPLE_MD = `# Novidades do CosturaOS

<!-- comentário ignorado -->

# 0.4.0

Janela própria e atualizações integradas.

O que muda:
- Janela própria: abre pronta sem piscar no Windows.
- Tela de atualizações: barra de progresso e histórico.

# 0.3.1

Lapidação de login e responsividade.

O que muda:
- Login mais estável e responsivo.

# 0.3.0

Operação completa no banco.

O que muda:
- Novas telas de operação.
`;

describe("releaseNotes", () => {
  it("extrai abertura, título da lista e itens da versão pedida", () => {
    const parsed = parseReleaseNotes(SAMPLE_MD, "0.4.0");
    expect(parsed).toEqual({
      version: "0.4.0",
      intro: ["Janela própria e atualizações integradas."],
      listTitle: "O que muda",
      items: [
        "Janela própria: abre pronta sem piscar no Windows.",
        "Tela de atualizações: barra de progresso e histórico.",
      ],
    });
  });

  it("retorna null quando a versão não existe no arquivo", () => {
    expect(parseReleaseNotes(SAMPLE_MD, "9.9.9")).toBeNull();
  });

  it("lista as versões recentes a partir da instalada", () => {
    const recent = getRecentReleaseNotes(SAMPLE_MD, "0.3.1", 2);
    expect(recent.map((r) => r.version)).toEqual(["0.3.1", "0.3.0"]);
  });

  it("resume itens longos usando o rótulo antes dos dois-pontos", () => {
    expect(summarizeReleaseItem("Janela própria: abre pronta sem piscar no Windows.")).toBe("Janela própria");
    expect(summarizeReleaseItem("Primeira frase curta. Segunda frase.")).toBe("Primeira frase curta");
  });

  it("só exibe novidades quando autenticado e versão ainda não foi vista", () => {
    expect(
      shouldShowWhatsNew({ lastSeenVersion: "0.3.1", currentVersion: "0.4.0", authenticated: true }),
    ).toBe(true);
    expect(
      shouldShowWhatsNew({ lastSeenVersion: "0.4.0", currentVersion: "0.4.0", authenticated: true }),
    ).toBe(false);
    expect(
      shouldShowWhatsNew({ lastSeenVersion: "0.3.1", currentVersion: "0.4.0", authenticated: false }),
    ).toBe(false);
  });
});
