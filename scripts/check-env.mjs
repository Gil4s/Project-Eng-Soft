// npm run doctor — confere se a máquina tem tudo o que o SETUP.md pede.
// Sai com código 1 se faltar algo obrigatório, para servir também em CI.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

const isWindows = process.platform === "win32";

function run(command) {
  try {
    return execSync(command, { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

function major(version) {
  const match = /(\d+)\.(\d+)/.exec(version ?? "");
  return match ? Number(match[1]) : 0;
}

const checks = [
  {
    name: "Node.js 24 (LTS)",
    required: true,
    found: process.version,
    ok: major(process.version) >= 24,
    fix: "Instale o Node 24 LTS: https://nodejs.org (ou `nvm install 24`).",
  },
  {
    name: "npm 10+",
    required: true,
    found: run("npm --version"),
    ok: major(run("npm --version")) >= 10,
    fix: "Vem junto com o Node 24.",
  },
  {
    name: "Git",
    required: true,
    found: run("git --version"),
    ok: run("git --version") !== null,
    fix: "Instale o Git: https://git-scm.com/downloads",
  },
  {
    name: "Rust (rustc)",
    required: true,
    found: run("rustc --version"),
    ok: run("rustc --version") !== null,
    fix: "Instale pelo rustup: https://rustup.rs",
  },
  {
    name: "Cargo",
    required: true,
    found: run("cargo --version"),
    ok: run("cargo --version") !== null,
    fix: "Vem junto com o rustup.",
  },
  {
    name: "Dependências do projeto (npm install)",
    required: true,
    found: existsSync("node_modules") ? "instaladas" : "não instaladas",
    ok: existsSync("node_modules/@tauri-apps/cli"),
    fix: "Rode `npm install` na raiz do repositório.",
  },
  {
    name: "Arquivo .env do desktop",
    required: false,
    found: existsSync("apps/desktop/.env") ? "presente" : "ausente",
    ok: existsSync("apps/desktop/.env"),
    fix: "Copie apps/desktop/.env.example para apps/desktop/.env e preencha (peça os dados ao Guilherme).",
  },
  {
    name: "Arquivo .env do portal",
    required: false,
    found: existsSync("apps/portal/.env") ? "presente" : "ausente",
    ok: existsSync("apps/portal/.env"),
    fix: "Copie apps/portal/.env.example para apps/portal/.env e preencha.",
  },
  {
    name: "GitHub CLI (gh)",
    required: false,
    found: run("gh --version")?.split("\n")[0] ?? null,
    ok: run("gh --version") !== null,
    fix: "Opcional, facilita abrir PR: https://cli.github.com",
  },
];

if (isWindows) {
  checks.splice(5, 0, {
    name: "Toolchain MSVC do Rust (Windows)",
    required: true,
    found: run("rustup show active-toolchain"),
    ok: (run("rustup show active-toolchain") ?? "").includes("msvc"),
    fix: "Instale o Visual Studio Build Tools com 'Desenvolvimento para desktop com C++' e rode `rustup default stable-msvc`.",
  });
}

let missingRequired = 0;
console.log("\nCosturaOS — verificação do ambiente\n");
for (const check of checks) {
  const mark = check.ok ? "OK  " : check.required ? "FALTA" : "AVISO";
  console.log(`[${mark}] ${check.name}: ${check.found ?? "não encontrado"}`);
  if (!check.ok) {
    console.log(`        → ${check.fix}`);
    if (check.required) missingRequired += 1;
  }
}

if (missingRequired > 0) {
  console.log(`\n${missingRequired} item(ns) obrigatório(s) faltando. Veja o SETUP.md.\n`);
  process.exit(1);
}
console.log("\nAmbiente pronto. Rode `npm run dev:desktop` para abrir o app.\n");
