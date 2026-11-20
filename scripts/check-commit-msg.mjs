// Regras de mensagem de commit do CosturaOS, usadas pelo hook local e pelo CI:
// 1. Conventional Commits: tipo(escopo opcional): descrição
// 2. Nenhuma marca de ferramenta de IA (co-autoria ou "gerado com").
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TYPES = ["feat", "fix", "docs", "style", "refactor", "perf", "test", "build", "ci", "chore", "revert"];
const HEADER = new RegExp("^(" + TYPES.join("|") + ")(\\([a-z0-9-]+\\))?!?: .+");
const AI_MARKS =
  /(co-authored-by:.*(claude|anthropic|copilot|openai|chatgpt|gpt|cursor|codeium|windsurf|gemini|devin|codex|tabnine|ai\b))|generated (with|by) .*(claude|copilot|chatgpt|cursor|ai\b)|🤖/i;

export function validate(message) {
  const text = message
    .split("\n")
    .filter((line) => !line.startsWith("#"))
    .join("\n")
    .trim();
  const header = text.split("\n")[0] ?? "";
  const errors = [];
  if (!/^(Merge|Revert) /.test(header) && !HEADER.test(header)) {
    errors.push(
      `O título "${header}" não segue o Conventional Commits. Use: tipo(escopo): descrição — tipos: ${TYPES.join(", ")}.`,
    );
  }
  if (AI_MARKS.test(text)) {
    errors.push(
      "A mensagem tem marca de ferramenta de IA (Co-Authored-By ou 'Generated with'). Remova a linha.",
    );
  }
  return errors;
}

// Uso pelo hook: node scripts/check-commit-msg.mjs <arquivo-da-mensagem>
// Só roda quando executado direto; o CI importa este arquivo apenas para usar validate().
const executadoDireto = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (executadoDireto && process.argv[2]) {
  const errors = validate(readFileSync(process.argv[2], "utf8"));
  if (errors.length > 0) {
    console.error("\nCommit recusado:\n- " + errors.join("\n- ") + "\n\nVeja o CONTRIBUTING.md.\n");
    process.exit(1);
  }
}
