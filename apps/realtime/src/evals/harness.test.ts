import { describe, it, expect } from "vitest";
import { join } from "node:path";
import { createMockProviders } from "../providers/mocks";
import { runCoachEval } from "./harness";

describe("runCoachEval", () => {
  it("runs gold set for two prompt versions", async () => {
    const { llm } = createMockProviders();
    const out = await runCoachEval({
      llm,
      goldDir: join(import.meta.dirname, "gold"),
    });
    expect(out.results.length).toBeGreaterThanOrEqual(1);
    expect(out.versionA).toBe("coach-v1");
    expect(out.versionB).toBe("coach-v2");
  });
});
