# Nohl Dojo

Voice sales-call practice for new life insurance reps — the step between a knowledge base and a first live call with Nohl.

A rep practices against an AI prospect over realtime voice while a **silent coach** (visible only to the rep) suggests how to handle objections. After the call: scorecard, history, manager summary, and coach evals.

> This coach is a **stand-in** that approximates Nohl’s “silent to the prospect” live coaching. The architecture keeps coach output on a separate bus so Nohl’s real coach can replace `CoachAgent` later.

## Stack

- `packages/shared` — protocol + scenario types
- `apps/realtime` — Node HTTP + WebSocket dual-agent pipeline (STT → Prospect LLM → TTS; Coach → UI only)
- `apps/web` — Next.js App Router UI (Nohl Dark tokens)

## Quick start

```bash
pnpm install
cp .env.example .env

# terminal 1 — realtime (MOCK_PROVIDERS=1 uses deterministic fakes)
MOCK_PROVIDERS=1 pnpm --filter @nohl-dojo/realtime start

# terminal 2 — web
pnpm --filter @nohl-dojo/web dev
```

Open http://localhost:3000/practice

### Postgres (optional for now)

Realtime currently keeps live sessions in memory. Schema + seed are ready:

```bash
docker run --name nohl-dojo-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=nohl_dojo -p 5432:5432 -d postgres:16
pnpm --filter @nohl-dojo/realtime db:push
pnpm --filter @nohl-dojo/realtime db:seed
```

## Demo path

1. Configure a hard prospect in ≤10s on `/practice`
2. Run a live call — coach suggestions appear after prospect turns
3. End call → scorecard with key moments
4. Browse `/history`, `/manager`, `/evals`

## Architecture invariant

Coach events never enter the prospect prompt, TTS, or outbound audio. Covered by bus isolation tests in `apps/realtime/src/bus.test.ts`.

## Latency (mock path, local)

| Stage | Typical |
|---|---|
| stt_done → llm_first_token | &lt;50ms (mock) |
| llm_first_token → tts_first_audio | &lt;50ms (mock) |
| Full turn (mock) | &lt;100ms |

With live Deepgram/OpenAI keys, set `MOCK_PROVIDERS=0` and fill `.env` — providers are interface-swappable.

## Tests

```bash
pnpm test
```

## Application note

Built as a showcase for Nohl’s AI-First Software Engineer role: realtime voice into LLMs, systems-over-feelings evals, and a product wedge on the hire → ramp journey.
