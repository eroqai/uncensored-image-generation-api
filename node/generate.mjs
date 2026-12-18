#!/usr/bin/env node
// Generate or edit an image with the eroq API, poll the job, save the file. Node 18 or later, no dependencies.
//
//   export EROQ_API_KEY=eroq_sk_...
//   node node/generate.mjs "medium shot of a detective in his fifties in a rain-soaked trench coat, parked car at night, sodium streetlight, shot on Canon EOS 5D, film grain" --aspect 4:3
//   node node/generate.mjs "mirror selfie of a woman in her thirties in a hotel bathroom, flash on" --model eroq-phone-uncensored --aspect 9:16
//
//   // Reference pictures (URLs or local files), addressed as Picture 1, Picture 2... in the prompt
//   node node/generate.mjs "the woman from Picture 1 wearing the coat from Picture 2, on a wet cobbled street" \
//     --model eroq-one --ref face.jpg --ref https://example.com/coat.jpg --aspect 3:4
//
//   // Edit: Picture 1 is the picture that changes, the prompt is the change
//   node node/generate.mjs "make it night in a heavy snowstorm, keep the framing, her pose and the skyline" \
//     --model eroq-one --edit --ref rooftop.jpg
//
//   // Private mode: no file and no library entry is kept; the image comes back once, inline (b64_json)
//   node node/generate.mjs "a long hospital corridor at night, a single flickering tube light" --private --aspect 9:16
//
// Image generation is asynchronous: POST /v1/images/generations charges and answers
// 202 with one job per take, then GET /v1/images/generations/{id} (free) walks
// processing -> succeeded | failed. A failed take refunds itself.
//
// Docs: https://eroq.ai/docs/images  ·  https://eroq.ai/docs/image-status

import { createWriteStream } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { setTimeout as sleep } from 'node:timers/promises'
import { parseArgs } from 'node:util'

const API = `${(process.env.EROQ_API_URL ?? 'https://eroq.ai').replace(/\/$/, '')}/v1`
const KEY = process.env.EROQ_API_KEY
const EXTENSIONS = { 'image/webp': '.webp', 'image/png': '.png', 'image/jpeg': '.jpg' }
const PICTURE_TYPES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' }
const MAX_DATA_URI = 8_000_000 // characters; a local picture past about 6 MB should go as a URL
const OWN_ENGINES = 'eroq-uncensored, eroq-phone-uncensored, eroq-one'
const ASPECTS = ['1:1', '3:4', '4:3', '9:16', '16:9', 'retain']

/** One API call. Waits out a 429 (Retry-After) and throws on an error answer. */
async function call(method, path, body) {
  for (;;) {
    const res = await fetch(API + path, {
      method,
      headers: { Authorization: `Bearer ${KEY}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (res.status === 429) {
      const wait = Number(res.headers.get('retry-after') ?? 5)
      console.error(`rate limited, retrying in ${wait}s`)
      await sleep(wait * 1000)
      continue
    }
    const data = await res.json()
    if (!res.ok) throw new Error(`HTTP ${res.status} ${data.error?.code}: ${data.error?.message}`)
    return data
  }
}

/** A URL goes as is; a local file goes as a base64 data URI (passed through to the engine, not stored). */
async function reference(ref) {
  if (/^https?:\/\//.test(ref)) return ref
  const mime = PICTURE_TYPES[extname(ref).toLowerCase()]
  if (!mime) throw new Error(`unsupported picture: ${ref} (png, jpg, webp or gif)`)
  const uri = `data:${mime};base64,${(await readFile(ref)).toString('base64')}`
  if (uri.length > MAX_DATA_URI) throw new Error(`${ref} is too large to send inline: host it and pass its URL instead`)
  return uri
}

/** Poll one job until it lands. Returns its `data` items. */
async function waitFor(jobId, { every = 3000, timeout = 600_000 } = {}) {
  const deadline = Date.now() + timeout
  let lastPhase
  while (Date.now() < deadline) {
    const job = await call('GET', `/images/generations/${jobId}`)
    if (job.status === 'succeeded') {
      console.log(`${jobId}: done in ${((job.generation_ms ?? 0) / 1000).toFixed(1)}s`)
      // A private image is handed over once, to the poll that sees it finish
      if (!job.data?.length) console.error(`${jobId}: private image already delivered to an earlier poll`)
      return job.data ?? []
    }
    if (job.status === 'failed') {
      console.error(`${jobId}: failed (${job.error?.code}): ${job.error?.message} - credits refunded`)
      return []
    }
    if (job.phase !== lastPhase) {
      lastPhase = job.phase
      console.log(`${jobId}: ${lastPhase ?? job.status}`)
    }
    await sleep(every)
  }
  console.error(`${jobId}: still processing - poll it again later (job ids live 24 hours)`)
  return []
}

/** Write one `data` item: inline base64 (private renders) or a signed URL (valid 30 minutes). */
async function save(item, stem) {
  const path = stem + (EXTENSIONS[item.content_type] ?? '.webp')
  if (item.b64_json) {
    await writeFile(path, Buffer.from(item.b64_json, 'base64'))
  }
  else {
    const res = await fetch(item.url)
    if (!res.ok) throw new Error(`download failed: HTTP ${res.status}`)
    await pipeline(Readable.fromWeb(res.body), createWriteStream(path))
  }
  return path
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      model: { type: 'string', default: 'eroq-uncensored' },
      aspect: { type: 'string' },
      ref: { type: 'string', multiple: true, default: [] },
      edit: { type: 'boolean', default: false },
      cfg: { type: 'string' },
      batch: { type: 'string', default: '1' },
      private: { type: 'boolean', default: false },
      out: { type: 'string', default: 'image' },
    },
  })
  if (!KEY) throw new Error('Set EROQ_API_KEY first (create a key in your eroq dashboard, API keys).')
  const prompt = positionals[0]
  if (!prompt) throw new Error('Usage: node node/generate.mjs "prompt" [--model id] [--aspect 1:1] [--ref picture]... [--edit] [--cfg 1] [--batch 1-4] [--private]')
  if (values.aspect && !ASPECTS.includes(values.aspect)) throw new Error(`--aspect takes ${ASPECTS.join(', ')}`)
  if (values.edit && !values.ref.length) throw new Error('--edit needs the picture to change as the first --ref')
  if (values.ref.length > 10) throw new Error('10 reference pictures at most')

  if (values.private) {
    // Private mode is for eroq's own engines: privacy "private" in GET /v1/engines (free)
    const privacy = (await call('GET', '/engines')).privacy?.[values.model] ?? 'unknown'
    if (privacy !== 'private') {
      throw new Error(`${values.model} is not private (privacy: ${privacy}): its prompt goes to the model's maker. Use eroq's own engines in private mode: ${OWN_ENGINES}.`)
    }
  }

  const body = { model: values.model, prompt, batch: Number(values.batch) }
  if (values.aspect) body.aspect = values.aspect
  if (values.ref.length) body.references = await Promise.all(values.ref.map(reference))
  if (values.edit) body.edit = true
  if (values.cfg !== undefined) body.cfg_scale = Number(values.cfg)
  if (values.private) body.private = true

  const started = await call('POST', '/images/generations', body)
  console.log(`${started.model}: ${started.usage?.credits_spent} credits spent, ${started.usage?.credits_remaining} left`)

  // Some engines answer a private render inline, in the POST answer itself
  let items = started.data ?? []
  if (!items.length) {
    for (const job of started.jobs ?? []) items = items.concat(await waitFor(job.id))
  }

  for (const [index, item] of items.entries()) {
    const stem = items.length === 1 ? values.out : `${values.out}-${index + 1}`
    console.log('saved', await save(item, stem))
  }
  if (!items.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
