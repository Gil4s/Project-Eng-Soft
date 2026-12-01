#!/usr/bin/env bash
# Usado pelo workflow Publicar versão: publica um rascunho na hora marcada (ADR-010).
# Entradas por variável de ambiente: GH_TOKEN, VERSAO (1.2.0) e HORARIO (AAAA-MM-DD HH:MM, hora de
# Mossoró; vazio publica na hora).
set -euo pipefail

REPO="${REPO:-Gil4s/costuraos-releases}"
FUSO="America/Fortaleza"
# O GitHub encerra um job em 6 horas; a folga cobre a preparação e a conferência.
ESPERA_MAXIMA=21000

falhar() {
  echo "::error::$1"
  exit 1
}

resumir() {
  echo "$1" | tee -a "${GITHUB_STEP_SUMMARY:-/dev/null}"
}

[[ "${VERSAO:-}" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || falhar "Versão inválida. Use o formato 1.2.0, sem o v."
tag="v$VERSAO"

situacao=$(gh api "repos/$REPO/releases?per_page=100" \
  --jq ".[] | select(.tag_name == \"$tag\") | \"\(.draft) \(any(.assets[]; .name == \"latest.json\"))\"")
[ -n "$situacao" ] || falhar "Não há versão $tag gerada. Rode o workflow Release marcando rascunho."
read -r rascunho completa <<<"$situacao"
[ "$rascunho" = "true" ] || falhar "A versão $tag já está publicada."
[ "$completa" = "true" ] || falhar "O rascunho $tag está incompleto (sem latest.json). Gere de novo."

if [ -n "${HORARIO:-}" ]; then
  [[ "$HORARIO" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}\ [0-9]{2}:[0-9]{2}$ ]] ||
    falhar "Horário inválido. Use AAAA-MM-DD HH:MM."
  alvo=$(TZ="$FUSO" date -d "$HORARIO" +%s) || falhar "Data ou hora inexistente: $HORARIO."
  espera=$((alvo - $(date +%s)))
  ((espera > 0)) || falhar "Esse horário já passou. Deixe o campo vazio para publicar agora."
  ((espera <= ESPERA_MAXIMA)) || falhar "Faltam mais de 5h50. Marque a publicação mais perto do horário."
  resumir "Versão $tag conferida. Publicação marcada para $HORARIO (hora de Mossoró)."
  sleep "$espera"
fi

gh release edit "$tag" --repo "$REPO" --draft=false --latest

# Confere o endereço que o app instalado consulta.
canal="https://github.com/$REPO/releases/latest/download/latest.json"
for _ in 1 2 3 4 5 6 7 8 9 10; do
  publicada=$(curl -fsSL "$canal" | node -p "JSON.parse(require('fs').readFileSync(0, 'utf8')).version") || publicada=""
  if [ "$publicada" = "$VERSAO" ]; then
    resumir "Publicada. O app já encontra a versão $VERSAO."
    exit 0
  fi
  sleep "${INTERVALO_CONFERENCIA:-15}"
done
falhar "A versão foi publicada, mas o canal de atualização ainda não aponta para $VERSAO."
