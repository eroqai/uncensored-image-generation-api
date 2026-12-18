#!/usr/bin/env bash
# eroq's image models with their live price per image, the plan they need and their privacy.
# Free calls, nothing is charged. Needs curl and jq.
#
#   ./curl/models.sh                     # GET /v1/models, public, no key
#   EROQ_API_KEY=eroq_sk_... ./curl/models.sh   # adds privacy from GET /v1/engines
#
# Dollar columns: $9.99 for 1,000 credits (Starter pack) and $99.99 for 12,000 (Scale pack).
# privacy "private" = eroq's own engine, private mode possible; "logs" = the prompt goes to the model's maker.
set -euo pipefail
API="${EROQ_API_URL:-https://eroq.ai}/v1"

models=$(curl -sS "$API/models")
if [ -n "${EROQ_API_KEY:-}" ]; then
  engines=$(curl -sS "$API/engines" -H "Authorization: Bearer $EROQ_API_KEY")
else
  engines='{}'
fi

jq -rn --argjson m "$models" --argjson e "$engines" '
  def usd($c; $rate): ($c * $rate * 1000 | round / 1000 | tostring);
  ["model", "credits", "$ starter", "$ scale", "plan", "privacy", "pricing"],
  ($m.data[] | select(.kind == "image") |
    [.id, (.credits | tostring), usd(.credits; 0.00999), usd(.credits; 0.0083325),
     (.requires_plan // "any"), ($e.privacy[.id] // "-"), .pricing])
  | @tsv' | column -t -s $'\t'
