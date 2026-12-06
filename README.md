# PSL Council

Rates a face with every vision model on OpenRouter at once, then merges their
no-products, no-haircut tips into one plan and generates a realistic "after" photo.

## Run it

Double-click **Start PSL Council.cmd**. It starts a tiny local server (needs Node.js)
and opens http://localhost:8787. Without Node it opens `public/index.html` straight from the file;
pasting a key still works then, but "Sign in with OpenRouter" doesn't.

## Deploy on Cloudflare Workers

The app is a single static page (`public/index.html`), so the Worker just serves that folder.
`wrangler.jsonc` sets this up; there is no Worker script. `server.js` is only for running on your own PC.

In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick this repo, with:

| Setting | Value |
|---|---|
| Worker name | `psl-council` (must match `name` in `wrangler.jsonc`) |
| Build command | *(leave empty)* |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |

Or from your own PC: `npm install`, then `npx wrangler login`, then `npm run deploy`.
Each push to `main` redeploys automatically if the repo is connected.

## How it works

1. **Key:** paste an OpenRouter key, or sign in with OpenRouter (creates a key for this app).
2. **Photo:** a front photo (required) and a side profile (optional). Both are resized to 1024 px.
3. **Council:** pick a preset:
   - **Budget** (default): every vision model that costs about $0.002 or less per rating, roughly 58 models for about $0.06 a run.
   - **Free only**: the free models.
   - **Flagships**: the 2 newest models from each big provider (around $0.65 a run).
   - **Every vision model**: all of them (about 228 models, around $9 a run).
   You can also tick models one by one. The app asks before a run that costs more than your cap (default $0.30).
4. Each model returns a PSL score (1–8), feature scores, strengths, weaknesses and tips.
   The headline score is the **median**, so one odd model can't skew it.
5. **Head judge:** `qwen/qwen4-35b-a3b`, pinned to provider `makora/fp4`, with reasoning turned on, merges all the tips into one ranked plan.
   If that provider rejects the request, it retries on any provider. You can change all of this under Settings.
6. **Preview:** an image model (default `google/gemini-3.1-flash-lite-image`, about $0.04) edits your
   photo to show the plan's result: same face and hair, no makeup. You can pick more image models.

## Guardrails

- Tips are limited to free habits: body fat, posture, sleep, de-puffing, expression, training and photo technique.
  Products, hair changes, surgery, drugs, bonesmashing and extreme diets are excluded, both in each model's instructions and in the head judge's merge.
- Adults only: there's an 18+ checkbox. If a third or more of the models think the person looks under 18,
  the app hides the score, the plan and the preview.
- The page talks to OpenRouter directly. Nothing goes anywhere else, and the key stays in your browser only (untick "Remember" to not keep it).
