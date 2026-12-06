# Nohl Sales Training

Unofficial demo I built for a Nohl job application. Not an official Nohl product.

It's a voice practice tool for new life-insurance reps. You set up an AI prospect, talk to them on a live call, and a silent coach gives you tips on screen (the prospect never hears that). When the call ends you get a scorecard. There's also history, a simple manager view, and coach evals.

Live: https://nohl-sales-practice.vercel.app  
Realtime API: Railway (WebSocket + session server)

## How it works

Two agents share the call, but on purpose they don't share everything:

- **Prospect** — hears you, answers with voice (STT → LLM → TTS)
- **Coach** — only writes tips to the UI after the prospect finishes a turn

That separation is the main design choice. Coach text never goes into the prospect prompt or the outbound audio.

## Run locally

```bash
pnpm install
cp .env.example .env
```

Terminal 1:

```bash
pnpm --filter @nohl-dojo/realtime start
```

Terminal 2:

```bash
pnpm --filter @nohl-dojo/web dev
```

Open http://localhost:3000/practice

For mock mode (no API keys), set `MOCK_PROVIDERS=1` in `.env`.  
For real voice, put `OPENAI_API_KEY` and `DEEPGRAM_API_KEY` and keep `MOCK_PROVIDERS=0`.

## Repo layout

- `apps/web` — Next.js UI
- `apps/realtime` — Node HTTP + WebSocket server
- `packages/shared` — shared types / scenario config

## Deploy

- Web → Vercel
- Realtime → Railway (needs a long-running process for WebSockets; Vercel alone isn't enough)

Set on Vercel:

- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_REALTIME_URL` (`wss://...`)

Set on Railway:

- `OPENAI_API_KEY`, `DEEPGRAM_API_KEY`, `MOCK_PROVIDERS=0`
- `WEB_ORIGIN` = your Vercel URL (no trailing slash)

## Tests

```bash
pnpm test
```

## Note

Sessions are still in memory on the realtime server. Restarting Railway drops live sessions. Postgres schema/seed exists but isn't required for the demo path.
