# PSL Council

Rates a face with every vision model on OpenRouter at once: a strictly calibrated PSL score, 17 feature scores and a face read.
Then an advice model looks at your photo and the council's scores and writes one plan aimed at your actual weak points,
from free habits to haircuts, products and surgery, with a realistic max potential and an AI "after" photo at the level you pick.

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
3. **Rating style:** *Honest*, *Strict* (default) or *Brutal*. Every judge gets a calibration brief: 4.0 is the real street median,
   only about 16% of people are 5+, one clear weak point keeps you under 4.5, and AI models overrate by 0.5–1 point, so they must correct for it.
   The answer template has no example numbers, so weak models can't just copy them.
4. **Tips can include:** free habits always, plus *Haircut & grooming*, *Products* and *Clinic & surgery* (all on by default; untick any you don't want).
5. **Council:** pick a preset:
   - **Budget** (default): every vision model that costs about $0.0025 or less per rating, roughly 60 models for about $0.07 a run.
   - **Free only**: the free models.
   - **Flagships**: the 2 newest models from each big provider (around $0.90 a run).
   - **Every vision model**: all of them (about 228 models, around $12 a run).
   You can also tick models one by one. The app asks before a run that costs more than your cap (default $0.30).
6. Each model returns a PSL score (1–8), a potential score for each level, 17 feature scores (harmony, dimorphism, eye area,
   canthal tilt, brows, nose, lips, cheekbones, midface, jawline, chin, skin, hair, hairline, leanness, teeth and smile, neck and posture),
   face shape, eye type, canthal tilt and hairline, and 3–5 tips aimed at weaknesses it can see.
   Potentials are capped at realistic gains (habits +0.1–0.4, grooming +0.1–0.4, products +0.1–0.3, surgery +0.2–1.0 only for a real structural flaw).
   Headline numbers are **weighted medians**: stronger (pricier) models count up to 5× more than tiny free ones (turn this off under Settings).
   With 5+ ratings, any score more than 1.5 points from the median is ignored as an outlier (hollow dot), and with fewer than 5 the app warns that the score is shaky.
7. **Advice model:** `google/gemini-3.8-flash` (about $0.03 a run) gets your photo plus the council's consensus and a reference brief
   (body-fat thresholds, haircuts by face shape, beard and brows, skincare actives and strengths, hair-loss treatment, teeth,
   and which procedure fixes which flaw). Every plan item has to name the weakness it fixes. If it fails, the app tries
   `qwen/qwen4-35b-a3b` on `makora/fp4`, then on any provider, and finally groups the council's tips itself. Change the model under Settings.
8. **Your ceiling:** a table from *Now* through each level to your **max potential**.
9. **Preview:** an image model (default `google/gemini-3.1-flash-lite-image`, about $0.04) edits your photo at the level you pick,
   up to max, including the recommended haircut. You can pick more image models.

## Notes

- There's an 18+ checkbox. The models are told you've confirmed you're an adult, so looking young doesn't block your results.
- Dangerous stuff is never suggested: bonesmashing, steroids, SARMs, DNP, melanotan, DIY injections, crash diets.
  Prescription treatments and surgery are listed with costs and risks, and need a licensed doctor.
- The page talks to OpenRouter directly. Nothing goes anywhere else, and the key stays in your browser only (untick "Remember" to not keep it).
