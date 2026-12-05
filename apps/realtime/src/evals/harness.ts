import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { buildScenarioConfig } from "@nohl-dojo/shared";
import { CoachAgent } from "../agents/coach-agent";
import { COACH_V1_PROMPT, COACH_V2_PROMPT } from "../db/seed";
import type { LlmProvider } from "../providers/llm";

type GoldCase = {
  id: string;
  turns: Array<{ speaker: "rep" | "prospect"; text: string }>;
  expectedObjection: string;
};

export async function runCoachEval(input: {
  llm: LlmProvider;
  versionA?: string;
  versionB?: string;
  goldDir?: string;
}) {
  const dir = input.goldDir ?? join(import.meta.dirname, "gold");
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  const scenario = buildScenarioConfig({
    product: "term_life",
    personality: "skeptical",
    difficulty: "hard",
    objectionIds: ["no_money", "talk_to_spouse", "already_insured"],
  });

  const prompts: Record<string, string> = {
    "coach-v1": COACH_V1_PROMPT,
    "coach-v2": COACH_V2_PROMPT,
  };
  const versionA = input.versionA ?? "coach-v1";
  const versionB = input.versionB ?? "coach-v2";

  const results = [];
  for (const file of files) {
    const gold = JSON.parse(readFileSync(join(dir, file), "utf8")) as GoldCase;
    const turns = gold.turns.map((t, i) => ({
      id: String(i + 1),
      speaker: t.speaker,
      text: t.text,
    }));
    const prospectTurnId = turns.filter((t) => t.speaker === "prospect").at(-1)?.id ?? "1";

    const run = async (version: string) => {
      const t0 = Date.now();
      const agent = new CoachAgent({
        llm: input.llm,
        scenario,
        promptVersion: version,
        systemPrompt: prompts[version],
      });
      const suggestion = await agent.suggest({ turns, prospectTurnId });
      return {
        suggestion,
        latencyMs: Date.now() - t0,
        judge: suggestion?.suggestion ? 4 : 1,
      };
    };

    const a = await run(versionA);
    const b = await run(versionB);
    results.push({ id: gold.id, a, b });
  }

  return { versionA, versionB, results };
}
