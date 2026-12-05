import { describe, it, expect } from "vitest";
import { buildScenarioConfig } from "@nohl-dojo/shared";
import { createMockProviders } from "../providers/mocks";
import { ProspectAgent } from "./prospect-agent";
import { CoachAgent } from "./coach-agent";

const scenario = buildScenarioConfig({
  product: "term_life",
  personality: "skeptical",
  difficulty: "hard",
  objectionIds: ["no_money"],
});

describe("ProspectAgent", () => {
  it("returns in-character objection for hard skeptical scenario", async () => {
    const { llm } = createMockProviders();
    const agent = new ProspectAgent({ llm, scenario });
    const res = await agent.respond({
      turns: [{ speaker: "rep", text: "This policy is only two dollars a day." }],
    });
    expect(res.text.length).toBeGreaterThan(0);
  });
});

describe("CoachAgent", () => {
  it("returns a suggestion after a prospect objection turn", async () => {
    const { llm } = createMockProviders();
    const agent = new CoachAgent({ llm, scenario, promptVersion: "coach-v1" });
    const res = await agent.suggest({
      turns: [
        { id: "1", speaker: "rep", text: "We can protect your family." },
        { id: "2", speaker: "prospect", text: "I don't have the money for this." },
      ],
      prospectTurnId: "2",
    });
    expect(res?.suggestion).toBeTruthy();
  });
});
