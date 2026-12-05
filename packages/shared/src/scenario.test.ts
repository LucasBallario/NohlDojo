import { describe, it, expect } from "vitest";
import { SCENARIO_PRESETS, buildScenarioConfig } from "./scenario";

describe("buildScenarioConfig", () => {
  it("builds a hard term-life skeptical scenario with objections", () => {
    const cfg = buildScenarioConfig({
      product: "term_life",
      personality: "skeptical",
      difficulty: "hard",
      objectionIds: ["no_money", "talk_to_spouse", "already_insured"],
    });
    expect(cfg.product).toBe("term_life");
    expect(cfg.personality).toBe("skeptical");
    expect(cfg.difficulty).toBe("hard");
    expect(cfg.objections).toHaveLength(3);
    expect(cfg.objections[0]?.label).toBeTruthy();
  });

  it("exposes presets for setup UI", () => {
    expect(SCENARIO_PRESETS.products).toContain("term_life");
    expect(SCENARIO_PRESETS.personalities).toContain("friendly_unsure");
  });
});
