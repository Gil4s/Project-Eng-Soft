// Parser puro de docs/release/NOVIDADES.md (embutido no app, funciona sem internet).

export interface ReleaseNotes {
  version: string;
  intro: string[];
  listTitle: string | null;
  items: string[];
}

export const WHATS_NEW_STORAGE_KEY = "costuraos:novidades_versao_vista";

const VERSION_HEADING_RE = /^#\s+(\d+\.\d+\.\d+(?:-[0-9A-Za-z.]+)?)\s*$/;

/** Lê a seção `# <version>` do arquivo de novidades até o próximo cabeçalho `# `. */
export function parseReleaseNotes(markdown: string, version: string): ReleaseNotes | null {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const startIndex = lines.findIndex((line) => line.trim() === `# ${version}`);
  if (startIndex < 0) return null;

  const intro: string[] = [];
  const items: string[] = [];
  let listTitle: string | null = null;
  let insideComment = false;

  for (const raw of lines.slice(startIndex + 1)) {
    const line = raw.trim();
    if (line.startsWith("<!--")) {
      insideComment = !line.endsWith("-->");
      continue;
    }
    if (insideComment) {
      if (line.endsWith("-->")) insideComment = false;
      continue;
    }
    if (line.startsWith("# ")) break;
    if (!line) continue;

    if (line.startsWith("- ")) {
      items.push(line.slice(2).trim());
    } else if (line.endsWith(":") && items.length === 0) {
      listTitle = line.slice(0, -1).trim();
    } else {
      intro.push(line);
    }
  }

  if (intro.length === 0 && items.length === 0) return null;
  return { version, intro, listTitle, items };
}

/** Retorna as últimas `limit` versões a partir da versão instalada (ou da mais recente do arquivo). */
export function getRecentReleaseNotes(markdown: string, installedVersion: string, limit = 3): ReleaseNotes[] {
  const versions = markdown
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => VERSION_HEADING_RE.exec(line.trim())?.[1])
    .filter((value): value is string => value !== undefined);

  const start = Math.max(0, versions.indexOf(installedVersion));
  return versions
    .slice(start, start + limit)
    .map((ver) => parseReleaseNotes(markdown, ver))
    .filter((entry): entry is ReleaseNotes => entry !== null);
}

/** Resume um item da lista para a linha do tempo compacta ("Título: detalhes" -> "Título"). */
export function summarizeReleaseItem(text: string): string {
  const colonIdx = text.indexOf(":");
  let short = colonIdx >= 6 && colonIdx <= 64 ? text.slice(0, colonIdx) : text;
  const endIdx = short.search(/[.!?](\s|$)/);
  if (endIdx > 0) short = short.slice(0, endIdx);
  return short.trim();
}

/** Define se o modal de novidades deve aparecer na abertura atual. */
export function shouldShowWhatsNew(params: {
  lastSeenVersion: string | null;
  currentVersion: string;
  authenticated: boolean;
}): boolean {
  if (!params.authenticated) return false;
  return params.lastSeenVersion !== params.currentVersion;
}

export function readLastSeenWhatsNew(): string | null {
  try {
    return window.localStorage.getItem(WHATS_NEW_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function markWhatsNewAsSeen(version: string): void {
  try {
    window.localStorage.setItem(WHATS_NEW_STORAGE_KEY, version);
  } catch {
    // Sem localStorage disponível: segue sem travar.
  }
}
