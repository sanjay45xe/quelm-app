# Quelm — Stochastic Decision Engine

A futuristic decision-simulation app. Three AI personas (Perfectionist,
Pragmatist, Speed-Runner) reason through your dilemma in parallel, with
randomized "chaos factors" injected into each run.

## Stack

- React + Vite (frontend)
- Vercel serverless function at `/api/simulate` (backend — keeps your
  Anthropic API key secret, never exposed to the browser)

## Run locally

```bash
npm install
npm run dev
```

The dev server runs the frontend only. The `/api/simulate` serverless
function needs Vercel's dev runtime to work locally:

```bash
npm install -g vercel
vercel dev
```

Either way, create a `.env.local` file with your key first:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Deploy to Vercel

1. Push this folder to a GitHub repo (or run `vercel` directly from this
   folder via the CLI — it'll prompt you to log in and link a project).
2. In the Vercel dashboard, go to your project → **Settings → Environment
   Variables** and add:
   - `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com/settings/keys)
3. Redeploy (or it'll deploy automatically on first import).

That's it — Vercel auto-detects the Vite framework and the `/api` folder
as serverless functions, using the `vercel.json` in this repo.

### CLI deploy (fastest path)

```bash
npm install -g vercel
vercel login
vercel          # deploys a preview
vercel --prod   # promotes to production
```

It will ask to link/create a project the first time. Add the
`ANTHROPIC_API_KEY` env var either via the dashboard or:

```bash
vercel env add ANTHROPIC_API_KEY
```

## Project structure

```
quelm-app/
├── api/
│   └── simulate.js      ← serverless function, calls Anthropic, hides the key
├── src/
│   ├── App.jsx           ← all pages + UI (Home, About, How it works, Engine)
│   └── main.jsx          ← React entry point
├── index.html
├── package.json
├── vite.config.js
└── vercel.json
```
