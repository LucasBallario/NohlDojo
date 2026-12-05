import { describe, it, expect } from "vitest";
import { buildScenarioConfig } from "@nohl-dojo/shared";
import { createMockProviders } from "../providers/mocks";
import { ScorecardService } from "./scorecard-service";

const scenario = buildScenarioConfig({
  product: "term_life",
  personality: "skeptical",
  difficulty: "hard",
  objectionIds: ["no_money"],
});

describe("ScorecardService", () => {
  it("computes talk/listen and fillers from turns", async () => {
    const { llm } = createMockProviders();
    const svc = new ScorecardService({ llm });
    const card = await svc.score({
      turns: [
        {
          id: "1",
          speaker: "rep",
          text: "Um so like our plan helps",
          startedAtMs: 0,
          endedAtMs: 4000,
        },
        {
          id: "2",
          speaker: "prospect",
          text: "I need to think",
          startedAtMs: 4000,
          endedAtMs: 6000,
        },
      ],
      traces: [],
      scenario,
    });
    expect(card.fillerWordCount).toBeGreaterThanOrEqual(2);
    expect(card.talkListenRatio).toBeCloseTo(4 / 2, 1);
    expect(card.keyMoments.length).toBeGreaterThanOrEqual(1);
  });
});
