#!/usr/bin/env bash
# Usado pelo workflow Release: decide se a versão de apps/desktop/package.json precisa ser gerada.
# Entradas por variável de ambiente: GH_TOKEN, EVENTO (nome do evento) e RASCUNHO (true ou vazio).
set -euo pipefail

REPO="${REPO:-Gil4s/costuraos-releases}"
versao=$(node -p "require('./apps/desktop/package.json').version")
tag="v$versao"

# Só conta como gerada a versão que tem o latest.json: uma execução que falhou no meio pode repetir.
completas=$(gh api "repos/$REPO/releases?per_page=100" \
  --jq '.[] | select(any(.assets[]; .name == "latest.json")) | "\(.tag_name) \(.draft)"')

if grep -qx "$tag false" <<<"$completas" && [ "${RASCUNHO:-}" = "true" ]; then
  echo "::error::A versão $versao já está publicada. Aumente a versão antes de gerar um rascunho."
  exit 1
fi

if [ "${EVENTO:-}" = "push" ] && grep -q "^$tag " <<<"$completas"; then
  echo "A versão $versao já foi gerada. Nada a publicar." | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
  echo "gerar=false" >>"${GITHUB_OUTPUT:-/dev/stdout}"
else
  echo "gerar=true" >>"${GITHUB_OUTPUT:-/dev/stdout}"
fi
