#!/usr/bin/env python3
"""Generate or edit an image with the eroq API, poll the job, save the file.

    export EROQ_API_KEY=eroq_sk_...
    python python/generate.py "medium shot of a detective in his fifties in a rain-soaked trench coat, parked car at night, sodium streetlight, shot on Canon EOS 5D, film grain" --aspect 4:3
    python python/generate.py "mirror selfie of a woman in her thirties in a hotel bathroom, flash on" --model eroq-phone-uncensored --aspect 9:16

    # Reference pictures (URLs or local files), addressed as Picture 1, Picture 2... in the prompt
    python python/generate.py "the woman from Picture 1 wearing the coat from Picture 2, on a wet cobbled street" \\
        --model eroq-one --ref face.jpg --ref https://example.com/coat.jpg --aspect 3:4

    # Edit: Picture 1 is the picture that changes, the prompt is the change
    python python/generate.py "make it night in a heavy snowstorm, keep the framing, her pose and the skyline" \\
        --model eroq-one --edit --ref rooftop.jpg

    # Private mode: no file and no library entry is kept; the image comes back once, inline (b64_json)
    python python/generate.py "a long hospital corridor at night, a single flickering tube light" --private --aspect 9:16

Image generation is asynchronous: POST /v1/images/generations charges and answers
202 with one job per take, then GET /v1/images/generations/{id} (free) walks
processing -> succeeded | failed. A failed take refunds itself.

Docs: https://eroq.ai/docs/images  ·  https://eroq.ai/docs/image-status
"""

import argparse
import base64
import mimetypes
import os
import sys
import time

import requests

API = os.environ.get("EROQ_API_URL", "https://eroq.ai").rstrip("/") + "/v1"
EXTENSIONS = {"image/webp": ".webp", "image/png": ".png", "image/jpeg": ".jpg"}
PICTURE_TYPES = {"image/png", "image/jpeg", "image/webp", "image/gif"}
MAX_DATA_URI = 8_000_000  # characters; a local picture past about 6 MB should go as a URL
OWN_ENGINES = "eroq-uncensored, eroq-phone-uncensored, eroq-one"


def client() -> requests.Session:
    key = os.environ.get("EROQ_API_KEY")
    if not key:
        sys.exit("Set EROQ_API_KEY first (create a key in your eroq dashboard, API keys).")
    session = requests.Session()
    session.headers["Authorization"] = f"Bearer {key}"
    return session


def call(session: requests.Session, method: str, path: str, **kwargs) -> dict:
    """One API call. Waits out a 429 (Retry-After) and stops on an error answer."""
    while True:
        res = session.request(method, API + path, timeout=120, **kwargs)
        if res.status_code == 429:
            wait = float(res.headers.get("Retry-After", "5"))
            print(f"rate limited, retrying in {wait:g}s", file=sys.stderr)
            time.sleep(wait)
            continue
        body = res.json()
        if res.status_code >= 400:
            error = body.get("error", {})
            sys.exit(f"HTTP {res.status_code} {error.get('code')}: {error.get('message')}")
        return body


def reference(ref: str) -> str:
    """A URL goes as is; a local file goes as a base64 data URI (passed through to the engine, not stored)."""
    if ref.startswith(("http://", "https://")):
        return ref
    mime = mimetypes.guess_type(ref)[0]
    if mime not in PICTURE_TYPES:
        sys.exit(f"unsupported picture: {ref} (png, jpg, webp or gif)")
    with open(ref, "rb") as picture:
        uri = f"data:{mime};base64," + base64.b64encode(picture.read()).decode()
    if len(uri) > MAX_DATA_URI:
        sys.exit(f"{ref} is too large to send inline: host it and pass its URL instead")
    return uri


def wait_for(session: requests.Session, job_id: str, every: float = 3, timeout: float = 600) -> list:
    """Poll one job until it lands. Returns its `data` items."""
    deadline = time.monotonic() + timeout
    last_phase = None
    while time.monotonic() < deadline:
        job = call(session, "GET", f"/images/generations/{job_id}")
        if job["status"] == "succeeded":
            print(f"{job_id}: done in {job.get('generation_ms', 0) / 1000:.1f}s")
            if not job.get("data"):
                # A private image is handed over once, to the poll that sees it finish
                print(f"{job_id}: private image already delivered to an earlier poll", file=sys.stderr)
            return job.get("data", [])
        if job["status"] == "failed":
            error = job.get("error", {})
            print(f"{job_id}: failed ({error.get('code')}): {error.get('message')} - credits refunded", file=sys.stderr)
            return []
        if job.get("phase") != last_phase:
            last_phase = job.get("phase")
            print(f"{job_id}: {last_phase or job['status']}")
        time.sleep(every)
    print(f"{job_id}: still processing after {timeout:.0f}s - poll it again later (job ids live 24 hours)", file=sys.stderr)
    return []


def save(item: dict, stem: str) -> str:
    """Write one `data` item: inline base64 (private renders) or a signed URL (valid 30 minutes)."""
    path = stem + EXTENSIONS.get(item.get("content_type", ""), ".webp")
    if item.get("b64_json"):
        with open(path, "wb") as out:
            out.write(base64.b64decode(item["b64_json"]))
    else:
        with requests.get(item["url"], stream=True, timeout=120) as res:
            res.raise_for_status()
            with open(path, "wb") as out:
                for chunk in res.iter_content(chunk_size=1 << 16):
                    out.write(chunk)
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate or edit an image with eroq.")
    parser.add_argument("prompt")
    parser.add_argument("--model", default="eroq-uncensored", help="an image id from GET /v1/models")
    parser.add_argument("--aspect", choices=["1:1", "3:4", "4:3", "9:16", "16:9", "retain"],
                        help="frame format; an edit keeps the picture's own frame when omitted")
    parser.add_argument("--ref", action="append", default=[], help="a reference picture, URL or local file (repeat, up to 10)")
    parser.add_argument("--edit", action="store_true", help="edit the first --ref with the prompt as the instruction")
    parser.add_argument("--cfg", type=float, help="prompt strength on eroq's own engines, 0 to 3 (default 1)")
    parser.add_argument("--batch", type=int, default=1, choices=[1, 2, 3, 4], help="takes per call")
    parser.add_argument("--private", action="store_true", help="private mode: no file or library entry kept, image returned once")
    parser.add_argument("--out", default="image", help="output file name, without extension")
    args = parser.parse_args()
    if args.edit and not args.ref:
        parser.error("--edit needs the picture to change as the first --ref")
    if len(args.ref) > 10:
        parser.error("10 reference pictures at most")

    session = client()

    if args.private:
        # Private mode is for eroq's own engines: privacy "private" in GET /v1/engines (free)
        privacy = call(session, "GET", "/engines").get("privacy", {}).get(args.model, "unknown")
        if privacy != "private":
            sys.exit(f"{args.model} is not private (privacy: {privacy}): its prompt goes to the model's maker. "
                     f"Use eroq's own engines in private mode: {OWN_ENGINES}.")

    body = {"model": args.model, "prompt": args.prompt, "batch": args.batch}
    if args.aspect:
        body["aspect"] = args.aspect
    if args.ref:
        body["references"] = [reference(ref) for ref in args.ref]
    if args.edit:
        body["edit"] = True
    if args.cfg is not None:
        body["cfg_scale"] = args.cfg
    if args.private:
        body["private"] = True

    started = call(session, "POST", "/images/generations", json=body)
    usage = started.get("usage", {})
    print(f"{started['model']}: {usage.get('credits_spent')} credits spent, {usage.get('credits_remaining')} left")

    if started.get("data"):
        # Some engines answer a private render inline, in the POST answer itself
        items = started["data"]
    else:
        items = []
        for job in started.get("jobs", []):
            items += wait_for(session, job["id"])

    for index, item in enumerate(items):
        stem = args.out if len(items) == 1 else f"{args.out}-{index + 1}"
        print("saved", save(item, stem))
    if not items:
        sys.exit(1)


if __name__ == "__main__":
    main()
