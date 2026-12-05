import { describe, it, expect } from "vitest";
import { COACH_V1_PROMPT, COACH_V2_PROMPT } from "./seed";
import * as schema from "./schema";

describe("db schema smoke", () => {
  it("exports required tables", () => {
    expect(schema.sessions).toBeTruthy();
    expect(schema.turns).toBeTruthy();
    expect(schema.coachEvents).toBeTruthy();
    expect(schema.traces).toBeTruthy();
    expect(schema.scorecards).toBeTruthy();
    expect(schema.promptVersions).toBeTruthy();
    expect(schema.evalRuns).toBeTruthy();
  });

  it("defines distinct coach prompt versions for evals", () => {
    expect(COACH_V1_PROMPT).toContain("JSON");
    expect(COACH_V2_PROMPT).toContain("high-conviction");
    expect(COACH_V2_PROMPT.length).toBeGreaterThan(COACH_V1_PROMPT.length);
  });
});
