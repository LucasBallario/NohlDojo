# Nohl Dojo — Product Design Spec

**Date:** 2026-12-05  
**Purpose:** Application showcase for AI-First Software Engineer at [Nohl](https://nohl.ai/)  
**Status:** Approved for implementation planning  

## 1. Summary

Nohl Dojo is a voice sales-call practice environment for new life-insurance reps. A rep runs a bidirectional voice call against an AI-simulated prospect while a live coach suggests how to handle objections — visible only to the rep. After the call, the rep gets a concrete scorecard. Agencies get faster ramp without burning paid leads.

**Product placement:** the missing step between Nohl’s *Sales knowledge base* and *First call with Nohl*.

**Delivery:** public deployed URL + GitHub repo (English throughout). Open demo (no login), rate-limited.

## 2. Problem & goals

**Problem:** New virtual-sales reps learn on live leads. That wastes expensive leads and erodes confidence, driving early attrition. Human roleplay does not scale; scripts alone are not enough.

**Goals:**
- Reps practice realistic conversations before the first real call, with immediate measurable feedback.
- Agencies get faster ramp and less manager time on inconsistent roleplay.
- The application artifact demonstrates: realtime voice, product sense for Nohl’s ramp journey, and AI systems rigor (latency traces + evals).

**Success criteria (demo):**
1. Configure a hard prospect in ≤10 seconds.
2. ~5-minute live call without crash or major dead air; per-stage latency documented.
3. Live coach suggestions, silent to the prospect.
4. Scorecard with ≥1 actionable key moment.
5. Evals UI compares two coach prompt/model versions with numbers.
6. Public deploy; rate limits do not break History/Evals seed content.

## 3. Users & access

| Persona | Needs |
|---|---|
| New rep | Practice anytime, live coaching, progress |
| Manager / agency owner | See who practiced, volume, outcomes; configure scenarios |

**Auth model:** no login. Open demo with IP + `demoClientId` (localStorage + cookie) rate limits. History is scoped to `demoClientId`. Manager and Evals use seed data plus recent anonymous demo activity. This is not real multi-tenant RBAC.

## 4. Scope

### In scope
1. Simulated prospect over realtime voice (natural turns + barge-in).
2. Live coach (objection → on-screen suggestion after prospect turn ends; optional coach-off mode).
3. Post-call scorecard (dimensions + objective metrics + key moments + next actions).
4. Session history and simple progress.
5. Manager summary view (demo-grade).
6. Eval harness (replay stored sessions, LLM-as-judge, version compare).

### Out of scope
- Dialing real numbers or talking to real prospects.
- Real customer/call data (all synthetic).
- Legal compliance advice or guarantees.
- Full Nohl OS (CRM, dialer, ATS, billing).
- Multi-agency auth / org management.
- Persisting raw audio in v1 (optional local debug only).

## 5. Architecture

**Approach:** dual-agent decoupled pipeline (not a single Realtime monolith, not a full telephony room).

```
Browser (Next.js + React, Nohl Dark design tokens)
  Practice | History | Manager | Evals
        │  WebSocket: PCM16 audio frames + JSON control events
        ▼
Realtime API server (Node, TypeScript)
  Session orchestrator
  STT ingress (streaming)
  ProspectAgent → LLM → TTS   (call path only)
  CoachAgent → UI events only (never TTS / prospect prompt)
  Latency tracer
  DemoGate (rate limits)
  Postgres persistence
```

**Hard invariant:** coach output is one-way to the rep’s browser. No path into the prospect prompt, TTS, or outbound audio. Enforced by separate event buses/topics and covered by tests.

**Deploy shape:** Vercel (or equivalent) for the web app + a long-lived Node service (Railway/Fly/etc.) for realtime voice.

**Realtime transport (v1):** WebSocket carrying PCM16 audio frames and JSON control/events. Avoids a second media stack (WebRTC) for the first ship; can be swapped later without changing agent boundaries.

**Providers (default, swappable behind interfaces):**
- STT: Deepgram (streaming)
- LLMs: OpenAI by default for prospect, coach, scorecard, and judge; evals may pin an alternate model/provider on a `prompt_version` for A/B
- TTS: OpenAI low-latency TTS by default; Cartesia as optional swap if latency/quality needs it

Interfaces per stage so evals and latency traces stay meaningful if a provider changes.

### Bounded units

| Unit | Responsibility | Depends on |
|---|---|---|
| `ScenarioConfig` | Product, personality, objections, difficulty | Seed/DB |
| `CallSession` | Turn state machine, barge-in, end | STT, agents, tracer |
| `ProspectAgent` | Simulated lead behavior | Transcript + scenario |
| `CoachAgent` | Objection → silent suggestion | Transcript + scenario |
| `ScorecardService` | Dimensions, metrics, key moments | Transcript + rubrics + traces |
| `EvalHarness` | Replay, judge, version diff | Stored sessions + prompt versions |
| `DemoGate` | Quotas for open demo | Postgres (or Redis) counters |

## 6. Product surfaces (UX)

Language: **English**. Visual system: `DESIGN.md` (Nohl Dark). Banner: “Open demo · rate-limited”.

### Practice — Setup
Configure in ≤10s: product (`Term life` / `Final expense`), personality (`Skeptical` / `Rushed` / `Friendly but unsure`), difficulty (`Easy` / `Hard`), 2–3 preset objections, **Live coach** on/off. CTA: **Start practice call**.

### Practice — Live call
Call workspace (not a dashboard): call state, timer, who-is-speaking, streaming transcript, **Coach** panel with “Silent to the prospect”. Suggestions fire when the prospect turn ends, not before. Barge-in cancels prospect TTS. **End call**.

### Scorecard
Dimensions: Discovery, Objection handling, Pitch clarity, Close attempt.  
Objective metrics: talk/listen ratio, response latency, filler words, duration.  
Key moments with timestamps → jump to transcript + better response.  
1–2 next actions. CTA: practice again.

### History
Session list (score, scenario, duration) → detail. Simple progress over last N scores for this `demoClientId`.

### Manager
Read-only agency narrative: practice volume, average scores, weakest objections. Seed reps + recent demos. No RBAC.

### Evals
Gold session set. Run coach `prompt_version` A vs B. Table: latency p50/p95 by stage, judge scores, regressions. One-click compare.

## 7. Data flow

### Start
`POST /sessions` with scenario, `coachEnabled`, `demoClientId` → `DemoGate` → create `CallSession` (`live`) → open realtime channel.

### Live loop
1. Rep audio → STT → `partial` / `final` events with timestamps.
2. Rep `final` → canonical transcript → **ProspectAgent only**.
3. Prospect text → TTS stream → browser. Trace: `stt_done`, `llm_first_token`, `tts_first_audio`, `tts_done`.
4. On prospect turn end: if coach on → `CoachAgent` → `coach.suggestion` on UI bus only.
5. Barge-in: cancel TTS + in-flight prospect generation; mark turn truncated.
6. Persist turns, coach events, and trace samples continuously.

### End
`End call` → `scoring` → `ScorecardService` on full transcript + traces → persist scores / key moments / next actions → navigate to scorecard.

### Evals
Batch over gold transcripts (no live audio). Coach (+ optional scorecard) under a `prompt_version`. Judge LLM + small hand-labeled set. Store `eval_runs` and diff.

### Minimal schema
`scenarios`, `sessions`, `turns`, `coach_events`, `traces`, `scorecards`, `prompt_versions`, `eval_runs`.

## 8. Error handling & degradation

- **Quotas:** sessions/day per IP + `demoClientId`; max call length ~5–8 minutes. On exhaust: friendly block; History/Evals seed still usable.
- **Mic denied:** block before creating a billable session; clear recovery steps.
- **STT failure:** short retry → graceful end + partial scorecard + `degraded`.
- **Prospect LLM/TTS timeout:** one controlled filler, then graceful end if persistent.
- **Coach failure:** call continues; panel shows “Coach unavailable”.
- **Scorecard failure:** transcript kept; scores pending/retry.
- **Dead air watchdog:** UI nudge and/or short in-character prospect prompt.
- **WS drop:** brief reattach to same `session_id`; else end and score what exists.
- **Observability:** `trace_id` per session; structured errors by stage; no real PII.

## 9. Testing

**Unit:** session state machine; coach/prospect bus isolation; objective scorecard metrics on fixtures; `DemoGate` quotas.

**Integration (mocked providers):** STT→Prospect→TTS event order and traces; coach only after `prospect_turn_end`; scorecard persistence with turn-linked key moments.

**Eval harness:** 8–15 gold conversations with expected objection handling; LLM-as-judge + manual labels on a subset; cheap CI smoke; full A/B in UI.

**Manual release checklist:** matches success criteria in §2.

**Not prioritized:** fragile browser-audio e2e in CI.

## 10. Application narrative (for README / reviewers)

Be explicit: this coach is a **stand-in** approximating Nohl’s “silent to the prospect” live coaching. The point is a clean integration surface so Nohl’s real coach could replace `CoachAgent` later.

Highlight: dual-agent isolation by architecture, per-stage latency, and eval-driven prompt changes — aligned with Nohl’s “systems over feelings” and the voice/telephony work in the role.

## 11. Implementation constraints (process)

- Prefer many small, reviewable git commits.
- Commits must show only the human author identity. Do **not** add `Co-authored-by: Cursor` (or equivalent) trailers.
- Quality over artificial timeboxes; ship the full vertical slice described here.

## 12. Next step

Create a detailed implementation plan (`writing-plans`), then build Practice → Live dual-agent path → Scorecard → History/Manager → Evals → deploy hardening.
