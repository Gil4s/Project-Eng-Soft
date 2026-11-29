import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";

const FALLBACK_TEMPLATE = (versao) =>
  `CosturaOS ${versao}. O aplicativo instalado baixa e instala esta atualização automaticamente.`;

/**
 * Extrai a seção `# <versao>` de `docs/release/NOVIDADES.md` em texto limpo para o canal de
 * atualização (`latest.json` / corpo da release no GitHub).
 */
export function extrairNotasDaVersao(markdown, versao) {
  const linhas = markdown.replace(/\r\n/g, "\n").split("\n");
  const inicio = linhas.findIndex((linha) => linha.trim() === `# ${versao}`);
  if (inicio < 0) return null;

  const corpo = [];
  for (const bruta of linhas.slice(inicio + 1)) {
    const limpa = bruta.trim();
    if (limpa.startsWith("# ")) break;
    if (limpa.startsWith("<!--") || limpa.endsWith("-->")) continue;
    corpo.push(bruta.trimEnd());
  }

  const texto = corpo.join("\n").trim();
  return texto.length > 0 ? texto : null;
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isCli) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const pkgPath = path.join(root, "apps/desktop/package.json");
  const novidadesPath = path.join(root, "docs/release/NOVIDADES.md");

  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const versao = process.argv[2] || pkg.version;
  const markdown = readFileSync(novidadesPath, "utf8");
  const notas = extrairNotasDaVersao(markdown, versao) ?? FALLBACK_TEMPLATE(versao);
  process.stdout.write(notas);
}
