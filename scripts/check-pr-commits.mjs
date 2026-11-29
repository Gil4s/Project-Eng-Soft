// CI: valida todas as mensagens de commit entre a base do PR e o HEAD.
import { execSync } from "node:child_process";
import { validate } from "./check-commit-msg.mjs";

const base = process.argv[2];
if (!base) {
  console.error("Uso: node scripts/check-pr-commits.mjs <sha-base>");
  process.exit(2);
}
const shas = execSync(`git rev-list --no-merges ${base}..HEAD`).toString().trim().split("\n").filter(Boolean);
let failed = 0;
for (const sha of shas) {
  const message = execSync(`git log -1 --format=%B ${sha}`).toString();
  const errors = validate(message);
  if (errors.length > 0) {
    failed += 1;
    console.error(`\n${sha.slice(0, 7)} ${message.split("\n")[0]}\n- ${errors.join("\n- ")}`);
  }
}
if (failed > 0) {
  console.error(
    `\n${failed} commit(s) fora das regras. Corrija com git rebase -i e force-push na sua branch.`,
  );
  process.exit(1);
}
console.log(`${shas.length} commit(s) verificados: tudo certo.`);
