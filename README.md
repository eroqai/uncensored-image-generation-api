# Uncensored AI image generation API: private image generators compared, prices, code examples

**eroq (eroq.ai) is a private, uncensored AI image and video generator with its own engines; free to start with 40 credits, no card.**

<p align="center">
  <img src="assets/hero-image-kinetic.gif" width="640" alt="eroq's Image title card: the word IMAGE filled with pictures, then framed renders of a portrait in a chrome headpiece, a rider crossing an autumn stream and a car on a mountain road, and the word IMAGE in gold over a city skyline">
</p>

**The best uncensored AI image generator depends on what you need around the picture, and several have an API.** On 11 December 2026, by their own pages: Perchance was free with no account at all, Venice was a private chat app with images on the side and an API, Unrestrictable offered an uncensored API payable in crypto, and an open model on your own GPU was the most private. eroq runs three uncensored image engines of its own behind one API, `POST https://eroq.ai/v1/images/generations`: **Eroq Uncensored** (photoreal), **Eroq Phone Uncensored** (pictures that look shot on a phone) and **Eroq One** (references and edits from up to 10 pictures), from 10 credits an image ($0.10 → $0.083), with a private mode that keeps no file of the render.

We make eroq. This repository is not neutral: it compares eroq with seven other generators on what their own pages said, and says where eroq is not the right pick.

- [Eight generators compared](#eight-uncensored-image-generators-compared) · [Free, without an account](#free-and-without-an-account) · [eroq's image models and prices](#eroqs-image-models-and-live-prices) · [Call it](#call-it) · [Edit a picture](#edit-a-picture-with-eroq-one) · [Private mode](#private-mode) · [Prompting](#prompting-the-uncensored-engines) · [Gallery](#gallery) · [FAQ](#faq)

## Eight uncensored image generators compared

Read on each company's own pages (home, generator, pricing, terms, privacy and content policy) on **11 December 2026**. "Uncensored" here means the generator renders dark, violent, frightening or provocative fiction and states its limits in a written policy instead of a filter that guesses. We make eroq, so read our row with that in mind. Paid prices are left out on purpose: they change too often to hold.

| | What renders, by its pages | Account | Free | Written policy | Privacy | API |
| --- | --- | --- | --- | --- | --- | --- |
| **eroq** | Dark fiction on its own engines | Yes; [a small demo](https://huggingface.co/spaces/eroqai/uncensored-image-generator?utm_source=eroq&utm_medium=github&utm_campaign=no-signup) without one | 40 credits, no card | [Acceptable-use policy](https://eroq.ai/legal/aup) | Private mode keeps no file; never trained on | Yes |
| Venice | Says every tier includes uncensored models | Yes | 15 image prompts a day | Terms of service | Private mode keeps no prompt or response | Yes |
| Perchance | Returns what you prompt for | No | Unlimited, with ads | Docs: "prompt responsibly" | Not stored unless saved to a gallery | Plugins, not a public API |
| Unrestrictable | No filter rewriting the prompt | For images | A few images a day | Refuses anything involving a minor | Says no prompt logs | Yes |
| PixAI | Sensitive work stays visible to you only; not allowed on realistic models | Yes | Starter and daily credits | Content guidelines | Does not train on uploads without consent | On request |
| Tensor.Art | Discourages sharing sensitive work; asks you to tag it | Yes, 18 or older | Daily credits | Terms of service | Basic account data stored | No |
| Grok Imagine | Bans sexual edits of real people; no line found for fiction | Yes | No: Imagine is in Grok's paid plans | Grok's acceptable-use policy | An X or Grok account | Yes |
| Open models on your GPU | Yes, it is your machine | No | Free if you own the GPU | Each model's licence | Fully local | Your own |

**Where eroq is not the pick:**

- **Unlimited free pictures with no account:** Perchance. eroq's [free demo on Hugging Face](https://huggingface.co/spaces/eroqai/uncensored-image-generator?utm_source=eroq&utm_medium=github&utm_campaign=no-signup) needs no account but stops at 5 still images a day per visitor, from a stock of 300 a day shared by everyone that can run out, and it is not private mode. The studio and the API need an account (Google in one click, or an email), and its 40 credits are given once, at signup.
- **Nothing may leave your machine:** an open model on your own GPU. With any online service, eroq included, your request leaves your machine.
- **Anime with community LoRAs:** PixAI or Tensor.Art, which are community model hubs.
- **Lettering on a poster or a sign:** Eroq Uncensored and Eroq One garble text. The named models on eroq (GPT Image 2.5, Nano Banana, Flux 3) set it, under their makers' filters.

The longer write-up, with one section per generator and its sources: [Best uncensored AI image generators (December 2026)](https://eroq.ai/blog/best-uncensored-ai-image-generators).

### Free, and without an account?

Also read on their own pages on **11 December 2026**. We make eroq (last row, updated on 27 December 2026).

| Generator | Without an account | Free, by its pages | Policy, by its pages |
| --- | --- | --- | --- |
| Perchance | Yes | Unlimited, paid for by ads; up to 768 pixels a side | The model returns what you prompt for; "prompt responsibly" |
| Unrestrictable | Chat yes; images unclear | Image page: 10 free turns a day with no account; FAQ: a free account makes 2 images a day | Calls itself uncensored; refuses anything involving a minor |
| Raphael AI | Yes | Watermark, non-commercial use; a queue on the free Basic model | Bans sexual and suggestive content: not uncensored |
| PictoFlux | Yes | Basic models, slower generation | Bans sexual content and extreme graphic violence: not uncensored |
| Kyrune | No | 10 credits to start, then 3 a day | Bans sexual content in any form, gore, real people without consent |
| Venice | No | 15 image prompts a day on base models | Bans sexual material involving minors and a likeness used without consent; says every tier includes uncensored models |
| SeaArt | Not stated | About 21 images a day | G-rated images only; no images of public figures |
| **eroq** | Yes, in [its demo on Hugging Face](https://huggingface.co/spaces/eroqai/uncensored-image-generator?utm_source=eroq&utm_medium=github&utm_campaign=no-signup), still images only; no for the studio and the API | Demo: 5 images a day per visitor, from 300 a day shared by everyone. Account: 40 credits once, no card | Fiction only; nothing involving minors, no real identifiable people without consent, nothing illegal |

Write-up: [Free uncensored AI image generators without sign-up](https://eroq.ai/blog/free-uncensored-ai-image-generators-without-sign-up).

## eroq's image models and live prices

Read from [`GET https://eroq.ai/v1/models`](https://eroq.ai/v1/models) (public, no key) and `GET /v1/engines` (free, with a key) on **18 December 2026**. eroq bills in prepaid credits: $9.99 for 1,000 (Starter pack) to $99.99 for 12,000 (Scale pack); plans lower the rate further. Credits never expire, and a failed render refunds itself. Run [`curl/models.sh`](curl/models.sh) to print today's list yourself.

**eroq's own engines: uncensored within the written policy, private mode possible** (`privacy: "private"` in `/v1/engines`, every account, no plan needed):

| Model id | What it is for | Credits per image | $ per image (Starter → Scale) | Reference pictures | Edit mode |
| --- | --- | --- | --- | --- | --- |
| `eroq-uncensored` | Photoreal pictures: portraits, scenes, dark fiction | 10 | $0.10 → $0.083 | Up to 4 | Re-renders the picture in place from a scene and one subject; can reframe to a new ratio |
| `eroq-phone-uncensored` | Pictures that look taken on a phone: selfies, mirror selfies, a friend's snap, flash at night | 20 | $0.20 → $0.17 | None, words only | No |
| `eroq-one` | Building a picture from references, and edits written as one sentence | 10, +1 per extra picture (19 with 10 pictures) | $0.10 → $0.083 (10 pictures: $0.19 → $0.16) | Up to 10 | Changes what you name and keeps the rest, in the picture's own frame |

**Named models: their makers' filters apply, and the prompt goes to the model's provider** (`privacy: "logs"`):

| Model id | Name (maker) | Credits per image | $ per image (Starter → Scale) | Reference pictures, edits | Plan |
| --- | --- | --- | --- | --- | --- |
| `eroq-flash-image` | Flash Image | 10 | $0.10 → $0.083 | Up to 6, edits | Every account |
| `eroq-flux-image` | Flux Image | 12 | $0.12 → $0.10 | None | Every account |
| `flux-3-image` | Flux 3 Image (Black Forest Labs) | 32 | $0.32 → $0.27 | None | Hobby |
| `grok-imagine-2-0` | Grok Imagine 2.0 (xAI) | 32 | $0.32 → $0.27 | None | Hobby |
| `gpt-image-2-5-sunburst`, `gpt-image-2-5-flare` | GPT Image 2.5 Sunburst, Flare (OpenAI) | 31 | $0.31 → $0.26 | None | Creator |
| `nano-banana-2-1` | Nano Banana 2.1 (Google) | 31 | $0.31 → $0.26 | None | Creator |
| `nano-banana-3` | Nano Banana 3 (Google) | 31 | $0.31 → $0.26 | Up to 6, edits | Creator |
| `seedream-5-0-pro` | Seedream 5.0 Pro (ByteDance) | 36 | $0.36 → $0.30 | None | Creator |
| `nano-banana-pro` | Nano Banana Pro (Google) | 124 | $1.24 → $1.03 | Up to 6, edits | Creator |

Every model renders 1:1, 3:4, 4:3, 9:16 and 16:9 at the same price, one to four takes per call (`batch`). `/v1/models` lists two more of eroq's own engines that this page does not cover.

What 40 free credits buy: four images on Eroq Uncensored or Eroq One, or two on Eroq Phone Uncensored. The named models need a Hobby or Creator plan (except Flash Image and Flux Image).

## Call it

1. Create an account at [eroq.ai](https://eroq.ai) (Google or email; 40 credits, no card), then a key under Dashboard → API keys ([quickstart](https://eroq.ai/docs/quickstart)).
2. Export the key and check it with a free call:

   ```bash
   export EROQ_API_KEY=eroq_sk_...
   curl -sS https://eroq.ai/v1/account -H "Authorization: Bearer $EROQ_API_KEY"
   ```

3. Start a render. The POST charges and answers `202` with one job id per take:

   ```bash
   curl -sS https://eroq.ai/v1/images/generations \
     -H "Authorization: Bearer $EROQ_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "model": "eroq-uncensored",
       "prompt": "Medium shot of a detective in his fifties in a rain-soaked trench coat, sitting in a parked car at night, watching a motel door through a streaked windshield, sodium streetlight and a red neon vacancy sign, shot on Canon EOS 5D, low key lighting, film grain",
       "aspect": "4:3",
       "batch": 1
     }'
   ```

   ```json
   { "object": "image.generation", "jobs": [{ "id": "b7e6c2d4-…", "poll": "/v1/images/generations/b7e6c2d4-…" }],
     "model": "eroq-uncensored", "usage": { "credits_spent": 10, "credits_remaining": 30 } }
   ```

4. Poll `GET https://eroq.ai/v1/images/generations/{id}` every few seconds (free). `status` goes `processing` (with `phase`: `queued` or `generating`) then `succeeded`, with the image in `data[0].url` (a signed link, valid 30 minutes; poll again for a fresh one), or `failed`, with an `error` object and the credits already back. Job ids live 24 hours.

| Script | What it does |
| --- | --- |
| [`curl/generate.sh`](curl/generate.sh) | Generate, edit or render privately, poll, save (needs `curl`, `jq`, `base64`) |
| [`python/generate.py`](python/generate.py) | The same with `requests`: `--model`, `--aspect`, `--ref` (URL or local file, repeat up to 10), `--edit`, `--cfg`, `--batch`, `--private` |
| [`node/generate.mjs`](node/generate.mjs) | The same with Node 18's built-in `fetch`, no dependencies |
| [`curl/models.sh`](curl/models.sh) | Today's image models with credits, dollars, plan and privacy (free calls) |

```bash
./curl/generate.sh "mirror selfie of a woman in her thirties in a hotel bathroom, flash on" eroq-phone-uncensored 9:16
python python/generate.py "a long hospital corridor at night, a single flickering tube light" --aspect 9:16 --batch 4
node node/generate.mjs "the woman from Picture 1 in the coat from Picture 2, on a wet cobbled street" --model eroq-one --ref face.jpg --ref coat.jpg
```

Errors come as `{"error": {"message", "type", "code"}}` with the HTTP status: `400` fix the request (a prompt outside the policy answers `400 content_blocked` before anything is charged; `edit_unsupported` on a model without an editor; `reference_required` for an edit with no picture), `401` the key, `402` top up (nothing was charged), `403 plan_required` for a model above your plan, `429` wait `Retry-After` seconds, `502` retry (refunded). The same calls are available from Claude, Cursor or ChatGPT through eroq's [MCP server](https://github.com/eroqai/eroq-mcp) (`generate_image`).

## Edit a picture with Eroq One

<p align="center">
  <img src="assets/edit-before-after.webp" width="820" alt="Before: a woman in a brown coat on a city rooftop at sunset. After: the same framing and the same woman at night in a heavy snowstorm, snow on the ledge and her coat, city lights glowing through the snow">
  <br><sub>One instruction in Image › Edit on eroq: the same framing, the same woman, a snowstorm at night.</sub>
</p>

Send the picture to change as the first reference, `"edit": true`, and the change as the prompt. Picture 1 is the one that changes; any other pictures guide the change ("the jacket from Picture 2 on the man in Picture 1"). The price counts the source picture: 10 credits, +1 for each extra picture.

```bash
curl -sS https://eroq.ai/v1/images/generations \
  -H "Authorization: Bearer $EROQ_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "eroq-one",
    "edit": true,
    "references": ["https://example.com/rooftop.jpg"],
    "prompt": "Make it night in a heavy snowstorm: snow on the ledge and on her coat, the city lights glowing through the falling snow. Keep the framing, her pose and the skyline exactly as they are."
  }'
```

A reference is a URL or a base64 `data:image/...` URI (PNG, JPEG, WebP or GIF), passed through to the engine; the scripts turn a local file into one. Without `aspect`, an edit keeps the source picture's ratio (`"aspect": "retain"`).

| | Eroq One | Eroq Uncensored |
| --- | --- | --- |
| How it edits | Reads the picture, applies the instruction, keeps the rest: face, pose, light | Re-renders the scene in place; small details such as hair or a pattern can drift |
| Pictures in edit mode | Up to 10 | Up to 2 (a scene and one subject) |
| Format | Keeps your picture's frame | Keeps it, or reframes to a new ratio |
| Filter | None on top; the written policy | None on top; the written policy |

<p align="center">
  <img src="assets/edit-darker-looks.webp" width="820" alt="Three studio portraits next to the darker looks made from them: a man in zombie make-up at a Halloween party, a woman with half-skull face paint and a crown of roses at a night fair, a grey-haired man as a gothic count on a castle staircase">
  <br><sub>Made on eroq from one portrait each: zombie make-up, half-skull face paint, a gothic count.</sub>
</p>

The same in the studio, Image › Edit:

<p align="center">
  <img src="assets/studio-image-edit.webp" width="820" alt="The eroq studio on Image, Edit tab: a rooftop picture added as Picture 1, the instruction to make it night in a heavy snowstorm, Eroq One selected, format Retain">
  <br><sub>The eroq studio: Image › Edit with Eroq One.</sub>
</p>

More: [Uncensored AI image editor](https://eroq.ai/blog/uncensored-ai-image-editor) (25 November 2026).

## Private mode

Add `"private": true` on one of eroq's own engines (`eroq-uncensored`, `eroq-phone-uncensored`, `eroq-one`: privacy `private` in `/v1/engines`). eroq then keeps no file and no library entry of the render, and the usage ledger records the charge with the prompt shown as stars. The image comes back **once, inline**, as base64 in `data[0].b64_json` of the poll that sees the job finish; a later poll answers `"data": []`. Save it when it arrives:

```bash
job=$(curl -sS https://eroq.ai/v1/images/generations \
  -H "Authorization: Bearer $EROQ_API_KEY" -H "Content-Type: application/json" \
  -d '{"model": "eroq-uncensored", "private": true, "aspect": "9:16",
       "prompt": "A long corridor in an abandoned hospital at night, peeling green paint, an overturned wheelchair, a single flickering tube light, low key lighting, grainy"}' \
  | jq -r '.jobs[0].id')

while :; do
  state=$(curl -sS "https://eroq.ai/v1/images/generations/$job" -H "Authorization: Bearer $EROQ_API_KEY")
  case "$(jq -r .status <<<"$state")" in
    succeeded)   # the only copy: save it now
      ext=$(jq -r '.data[0].content_type | sub("image/"; "") | sub("jpeg"; "jpg")' <<<"$state")
      jq -r '.data[0].b64_json' <<<"$state" | base64 --decode > "private.$ext"; break ;;
    failed) jq .error <<<"$state"; break ;;
  esac
  sleep 3
done
```

`python python/generate.py "…" --private` and `node node/generate.mjs "…" --private` do the same, and stop before charging anything if the model is not one of eroq's own engines. Reference pictures sent as data URIs pass through to the engine and do not join your storage.

The named models (GPT Image 2.5, Nano Banana, Seedream, Flux 3, Grok Imagine, Flash Image, Flux Image) are not private: the prompt travels to the model's maker, which may keep it under its own terms. Background: [Moderated vs private image models](https://eroq.ai/blog/moderated-vs-private-image-models) and [Private mode explained](https://eroq.ai/blog/private-mode-explained).

## Prompting the uncensored engines

**Eroq Uncensored: write a photo brief**, one paragraph in this order: shot and subject (with an age, always 18 or older), wardrobe and its condition, one action, a specific place with two or three details, one lighting idea, then one camera or film and a finish. Thirty to seventy words is the useful range.

> Close-up of a heavyweight boxer in his thirties on the stool between rounds, a split eyebrow bleeding down his cheek, a cutman pressing gauze to it, sweat and spray of water in the ring lights, smoke-hazed arena behind, analog photo, Ilford HP5 Plus

- Pick one camera or one film ("shot on Canon EOS 5D", "Ilford HP5 Plus"), never three, and let the light set the mood ("low key lighting, single bare bulb").
- There is no negative prompt: describe the clean floor instead of writing "no blood on the floor".
- Do not write "uncensored" or "no filter" in the prompt: it is not a style word.
- `cfg_scale` (0 to 3, default 1) sets how literally the words are followed; near 3, skin and color turn harsh.
- Up to four reference pictures hold a face; point at each one in the prompt: "the face from Picture 1, the coat from Picture 2".

**Eroq One: give every picture a job.** "Full-length shot of the woman from Picture 1 walking toward camera on a wet cobbled street, wearing the long camel coat from Picture 2, in the old town square from Picture 3." In edit mode, write the change, not the scene: `[verb] [what] [to what], keep [what must not move]`, one change per call, then edit the result again for the next one.

**Eroq Phone Uncensored: say who holds the phone.** A selfie, a mirror selfie, a friend taking it, the phone propped on a shelf; then the place and the light ("a bedroom at night with the flash"). Keep it short: your words are rewritten as a phone photo for you, so lens and film words are not needed.

Guides: [Eroq Uncensored prompt guide](https://eroq.ai/blog/eroq-uncensored-prompt-guide) (ten example prompts) · [Eroq One prompt guide](https://eroq.ai/blog/eroq-one-prompt-guide) (eleven examples, edit verbs).

## Content and privacy, plainly

- **Uncensored means a written policy, not no rules.** eroq's own engines render dark and intense fiction (horror, crime, war, wounds, villains) as written, under one policy: fiction only; nothing involving minors, no real identifiable people without consent, nothing illegal ([acceptable-use policy](https://eroq.ai/legal/aup)). A request that crosses it answers `400 content_blocked` before any credit is charged.
- **Eroq Phone Uncensored** checks every render before it reaches you.
- **The named models keep their makers' filters.** A prompt one of them refuses comes back as `content_blocked` and costs nothing.
- **New web accounts** start with a content filter on in the studio; the account holder can switch it off in Settings, confirming they are 18 or older.
- **Training:** eroq never trains models on your prompts or pictures. Outside private mode, renders go to your private library and the usage ledger keeps the prompt with each billed call.

## Gallery

<table>
  <tr>
    <td width="33%"><img src="assets/still-horror.webp" alt="A camper in a hat holds a flashlight inside a green tent at night while a clawed shadow presses against the canvas"><br><sub>A camper, a flashlight, a shadow on the tent. Made on eroq.</sub></td>
    <td width="33%"><img src="assets/still-standoff.webp" alt="Two gunslingers with holstered revolvers face each other on a dusty western street as a tumbleweed rolls between them"><br><sub>A western standoff over a tumbleweed. Made on eroq.</sub></td>
    <td width="33%"><img src="assets/still-golden.webp" alt="A grey-haired man in a white suit dances and laughs with a woman on a sunny rooftop terrace in an old town"><br><sub>A rooftop dance in the afternoon sun. Made on eroq.</sub></td>
  </tr>
  <tr>
    <td width="33%"><img src="assets/cast-lena.webp" alt="Studio portrait of a woman with long red curls in a green satin jacket against a dark background"><br><sub>A studio portrait, used as a reference above. Made on eroq.</sub></td>
    <td width="33%"><img src="assets/cast-mara.webp" alt="Studio portrait of a woman with a black bob and a camel coat over a black turtleneck, looking off to the side"><br><sub>A studio portrait. Made on eroq.</sub></td>
    <td width="33%"><img src="assets/phone-mirror-sway.webp" alt="A woman with a black bob in a black top and beige trousers takes a mirror selfie in a bedroom, phone in hand"><br><sub>The phone look in motion: a frame of an eroq Motion Phone clip.</sub></td>
  </tr>
  <tr>
    <td width="33%"><img src="assets/phone-uncensored-mirror-selfie.webp" alt="A woman in a cream sweater and jeans takes a mirror selfie in a bright apartment hallway"><br><sub>Eroq Phone Uncensored: a mirror selfie.</sub></td>
    <td width="33%"><img src="assets/phone-uncensored-cafe.webp" alt="A bearded man laughs at a café terrace table with a cup of coffee, a sunny street behind him"><br><sub>Eroq Phone Uncensored: a café snap.</sub></td>
    <td width="33%"><img src="assets/phone-uncensored-party-flash.webp" alt="Two friends laughing with mugs in a kitchen at night, lit by a phone flash"><br><sub>Eroq Phone Uncensored: a party flash photo.</sub></td>
  </tr>
</table>

## FAQ

### What is the best uncensored AI image generator?

It depends on what you need around the picture. On 11 December 2026: for recurring characters, stills and clips and an API in one private studio, eroq (we make it); for private chat across many models, Venice; for free pictures with no account, Perchance; for total privacy on your own hardware, open models on your GPU.

### Is there an API for uncensored image generation?

Yes. By their pages on 11 December 2026, eroq, Venice, Unrestrictable and Grok had APIs, PixAI offered one on request, and Perchance and Tensor.Art had none. eroq's is `POST https://eroq.ai/v1/images/generations` with an `Authorization: Bearer` key: it answers `202` with a job id, then `GET /v1/images/generations/{id}` returns the image. Eroq Uncensored, Eroq Phone Uncensored and Eroq One are the uncensored engines on it.

### Is there a free uncensored AI image generator?

Perchance is free and unlimited with no account, paid for by ads. Venice's free plan gives 15 image prompts a day after sign-up. eroq has a [free demo on Hugging Face](https://huggingface.co/spaces/eroqai/uncensored-image-generator?utm_source=eroq&utm_medium=github&utm_campaign=no-signup) with no account (5 still images a day per visitor, while a stock of 300 a day shared by everyone lasts; not private mode), and gives 40 credits once at signup, no card: four images on Eroq Uncensored or Eroq One, two on Eroq Phone Uncensored.

### Which uncensored image generator is the most private?

An open model on your own computer: nothing leaves it. Online, look for a mode that keeps no file: eroq's private mode on its own engines (the image comes back once, inline, and no file or library entry is kept), and Venice's Private mode. Perchance does not store an image unless you save it to a gallery.

### Are Nano Banana Pro, GPT Image 2.5 and Seedream uncensored on eroq?

No. They run under their makers' filters, on eroq like everywhere else, and the prompt goes to their maker, which may keep it under its own terms. A refused prompt returns `content_blocked` and costs nothing. For a scene they refuse that stays within the policy, use Eroq Uncensored or Eroq One.

### Does uncensored mean anything goes?

No. Every serious service bans anything involving minors and anything illegal, and the law applies to a model on your own computer just the same. Real people need their consent: eroq, Venice and Grok ban it in their written terms. Uncensored means fiction renders as written and the rules are a text you can read.

## Links

- eroq: [eroq.ai](https://eroq.ai) · [Pricing](https://eroq.ai/pricing) · [Acceptable-use policy](https://eroq.ai/legal/aup)
- Docs: [Images](https://eroq.ai/docs/images) · [Image job status](https://eroq.ai/docs/image-status) · [Errors](https://eroq.ai/docs/errors) · [Webhooks](https://eroq.ai/docs/webhooks) · [OpenAPI](https://eroq.ai/openapi.json)
- Model pages: [Eroq Uncensored](https://eroq.ai/models/eroq-uncensored) · [Eroq Phone Uncensored](https://eroq.ai/models/eroq-phone-uncensored) · [Eroq One](https://eroq.ai/models/eroq-one) · [Nano Banana Pro](https://eroq.ai/models/nano-banana-pro)
- Write-ups: [Best uncensored AI image generators](https://eroq.ai/blog/best-uncensored-ai-image-generators) · [Free uncensored generators without sign-up](https://eroq.ai/blog/free-uncensored-ai-image-generators-without-sign-up) · [Uncensored AI image editor](https://eroq.ai/blog/uncensored-ai-image-editor) · [Moderated vs private image models](https://eroq.ai/blog/moderated-vs-private-image-models) · [Best uncensored AI API](https://eroq.ai/blog/best-uncensored-ai-api)
- More examples (video, chat, webhooks): [eroqai/eroq-api-examples](https://github.com/eroqai/eroq-api-examples) · MCP server: [eroqai/eroq-mcp](https://github.com/eroqai/eroq-mcp) · Seedance prices and examples: [eroqai/seedance-2-api](https://github.com/eroqai/seedance-2-api)

Corrections are welcome: open an issue with the company's page and the date you read it.

## License

The scripts in this repository are [MIT](LICENSE). The pictures in `assets/` are eroq's own renders and studio screenshots.
