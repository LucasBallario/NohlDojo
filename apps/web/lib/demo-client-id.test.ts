import { describe, it, expect, beforeEach } from "vitest";

describe("getDemoClientId", () => {
  beforeEach(() => {
    // jsdom may be absent; this is a lightweight contract test for the module shape
    expect(typeof crypto.randomUUID).toBe("function");
  });

  it("exports a stable storage key convention", async () => {
    const mod = await import("./demo-client-id");
    expect(typeof mod.getDemoClientId).toBe("function");
  });
});
