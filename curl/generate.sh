#!/usr/bin/env bash
# Generate or edit an image with the eroq API, poll the job until it lands, save the file.
# Needs curl, jq and base64.
#
#   export EROQ_API_KEY=eroq_sk_...
#   ./curl/generate.sh "prompt" [model] [aspect]
#
#   ./curl/generate.sh "medium shot of a detective in his fifties in a rain-soaked trench coat, parked car at night, sodium streetlight, shot on Canon EOS 5D, film grain" eroq-uncensored 4:3
#   ./curl/generate.sh "mirror selfie of a woman in her thirties in a hotel bathroom, flash on" eroq-phone-uncensored 9:16
#
#   # Reference pictures (URLs or local files), addressed as Picture 1, Picture 2... in the prompt
#   REFS="face.jpg https://example.com/coat.jpg" ./curl/generate.sh \
#     "the woman from Picture 1 wearing the coat from Picture 2, walking on a wet cobbled street, overcast light" eroq-one 3:4
#
#   # Edit: Picture 1 is the picture that changes, the prompt is the change
#   EDIT=1 REFS="rooftop.jpg" ./curl/generate.sh \
#     "make it night in a heavy snowstorm, keep the framing, her pose and the skyline" eroq-one
#
#   # Private mode: no file and no library entry is kept; the image comes back once, inline
#   PRIVATE=1 ./curl/generate.sh "a long hospital corridor at night, a single flickering tube light" eroq-uncensored 9:16
#
# POST /v1/images/generations charges and answers 202 with one job per take.
# GET /v1/images/generations/{id} is free: processing -> succeeded | failed (a failed take refunds itself).
# Docs: https://eroq.ai/docs/images
set -euo pipefail
: "${EROQ_API_KEY:?Set EROQ_API_KEY (create a key in your eroq dashboard, API keys)}"
API="${EROQ_API_URL:-https://eroq.ai}/v1"
PROMPT="${1:?Usage: ./curl/generate.sh \"prompt\" [model] [aspect]}"
MODEL="${2:-eroq-uncensored}"
ASPECT="${3:-}"
OUT="${OUT:-image}"
AUTH="Authorization: Bearer $EROQ_API_KEY"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# Private mode is for eroq's own engines (privacy "private" in GET /v1/engines, a free call)
if [ "${PRIVATE:-0}" = "1" ]; then
  privacy=$(curl -sS "$API/engines" -H "$AUTH" | jq -r --arg m "$MODEL" '.privacy[$m] // "unknown"')
  if [ "$privacy" != "private" ]; then
    echo "$MODEL is not private (privacy: $privacy): its prompt goes to the model's maker." >&2
    echo "Use eroq's own engines in private mode: eroq-uncensored, eroq-phone-uncensored, eroq-one." >&2
    exit 1
  fi
fi

# References: a URL goes as is; a local file goes as a base64 data URI (passed through, not stored)
echo '[]' > "$work/refs.json"
for ref in ${REFS:-}; do
  if [ -f "$ref" ]; then
    case "$(printf '%s' "$ref" | tr '[:upper:]' '[:lower:]')" in
      *.png) mime=image/png ;;
      *.jpg|*.jpeg) mime=image/jpeg ;;
      *.webp) mime=image/webp ;;
      *.gif) mime=image/gif ;;
      *) echo "unsupported picture: $ref (png, jpg, webp or gif)" >&2; exit 1 ;;
    esac
    { printf 'data:%s;base64,' "$mime"; base64 < "$ref" | tr -d '\n'; } > "$work/ref.txt"
    jq --rawfile d "$work/ref.txt" '. + [$d]' "$work/refs.json" > "$work/refs.next" && mv "$work/refs.next" "$work/refs.json"
  else
    jq --arg u "$ref" '. + [$u]' "$work/refs.json" > "$work/refs.next" && mv "$work/refs.next" "$work/refs.json"
  fi
done

jq -n --arg model "$MODEL" --arg prompt "$PROMPT" --arg aspect "$ASPECT" \
  --arg edit "${EDIT:-0}" --arg private "${PRIVATE:-0}" --slurpfile refs "$work/refs.json" '
  {model: $model, prompt: $prompt}
  + (if $aspect != "" then {aspect: $aspect} else {} end)
  + (if ($refs[0] | length) > 0 then {references: $refs[0]} else {} end)
  + (if $edit == "1" then {edit: true} else {} end)
  + (if $private == "1" then {private: true} else {} end)' > "$work/body.json"

curl -sS "$API/images/generations" -H "$AUTH" -H "Content-Type: application/json" \
  --data-binary @"$work/body.json" -o "$work/started.json"
if jq -e '.error' "$work/started.json" >/dev/null; then jq '.error' "$work/started.json"; exit 1; fi
jq -r '"\(.model): \(.usage.credits_spent) credits spent, \(.usage.credits_remaining) left"' "$work/started.json"

# Save data[0] of a JSON answer: inline base64 (private) or a signed URL (valid 30 minutes)
save() {
  local answer=$1 ext
  ext=$(jq -r '.data[0].content_type // "image/webp" | {"image/png": "png", "image/jpeg": "jpg"}[.] // "webp"' "$answer")
  if jq -e '.data[0].b64_json' "$answer" >/dev/null; then
    jq -r '.data[0].b64_json' "$answer" | base64 --decode > "$OUT.$ext"
  else
    curl -sS -o "$OUT.$ext" "$(jq -r '.data[0].url' "$answer")"
  fi
  echo "saved $OUT.$ext"
}

# Some engines answer a private render inline, in the POST answer itself
if jq -e '(.data // []) | length > 0' "$work/started.json" >/dev/null; then
  save "$work/started.json"
  exit 0
fi

job=$(jq -r '.jobs[0].id' "$work/started.json")
while :; do
  sleep 3
  curl -sS "$API/images/generations/$job" -H "$AUTH" -o "$work/state.json"
  status=$(jq -r '.status' "$work/state.json")
  case "$status" in
    succeeded)
      if jq -e '(.data // []) | length == 0' "$work/state.json" >/dev/null; then
        # A private image is handed over once, to the poll that sees it finish
        echo "$job: private image already delivered to an earlier poll" >&2; exit 1
      fi
      save "$work/state.json"
      break ;;
    failed)
      jq '.error' "$work/state.json"; exit 1 ;;
    *)
      echo "$job: $(jq -r '.phase // .status' "$work/state.json")" ;;
  esac
done
