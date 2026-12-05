import { buildScenarioConfig } from "@nohl-dojo/shared";
import type { Db } from "./client";
import { promptVersions, sessions, scorecards } from "./schema";

export const COACH_V1_PROMPT = `You are a silent live sales coach for life insurance cold calls.
When the prospect raises an objection, reply with JSON only:
{"objectionLabel":"...","suggestion":"one concrete reply the rep should say"}
If there is no actionable objection, reply {"skip":true}.
Never address the prospect. Coach only the rep.`;

export const COACH_V2_PROMPT = `${COACH_V1_PROMPT}
Prefer short, high-conviction suggestions that acknowledge the emotion then reframe value.`;

export async function seedDemoData(db: Db): Promise<void> {
  await db
    .insert(promptVersions)
    .values([
      {
        id: "coach-v1",
        kind: "coach",
        model: "gpt-4o-mini",
        systemPrompt: COACH_V1_PROMPT,
      },
      {
        id: "coach-v2",
        kind: "coach",
        model: "gpt-4o-mini",
        systemPrompt: COACH_V2_PROMPT,
      },
    ])
    .onConflictDoNothing();

  const scenario = buildScenarioConfig({
    product: "term_life",
    personality: "skeptical",
    difficulty: "hard",
    objectionIds: ["no_money", "talk_to_spouse"],
  });

  const seedIds = [
    "11111111-1111-1111-1111-111111111111",
    "22222222-2222-2222-2222-222222222222",
    "33333333-3333-3333-3333-333333333333",
  ] as const;

  for (const [i, id] of seedIds.entries()) {
    await db
      .insert(sessions)
      .values({
        id,
        traceId: `seed-trace-${i + 1}`,
        demoClientId: `seed-rep-${String.fromCharCode(65 + i)}`,
        status: "done",
        scenario,
        coachEnabled: true,
        degraded: false,
        endedAt: new Date(),
      })
      .onConflictDoNothing();

    await db
      .insert(scorecards)
      .values({
        sessionId: id,
        dimensions: {
          discovery: 60 + i * 5,
          objection_handling: 55 + i * 5,
          pitch_clarity: 70,
          close_attempt: 40 + i * 10,
        },
        talkListenRatio: 1.2,
        avgResponseLatencyMs: 900,
        fillerWordCount: 3,
        durationMs: 300_000,
        keyMoments: [
          {
            turnId: "seed-turn",
            timestampMs: 120_000,
            summary: "Weak response to cost objection",
            betterResponse: "Acknowledge budget, then reframe daily cost.",
          },
        ],
        nextActions: ["Practice cost reframes", "Ask one discovery question earlier"],
      })
      .onConflictDoNothing();
  }
}
