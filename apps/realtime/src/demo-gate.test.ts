import { describe, it, expect } from "vitest";
import { DemoGate } from "./demo-gate";

describe("DemoGate", () => {
  it("allows first session and blocks after max per day", () => {
    const gate = new DemoGate({ maxSessionsPerDay: 2 });
    const day = "2026-12-05";
    expect(gate.check({ ip: "1.1.1.1", demoClientId: "c1", day })).toEqual({ ok: true });
    gate.recordSessionStart({ ip: "1.1.1.1", demoClientId: "c1", day });
    gate.recordSessionStart({ ip: "1.1.1.1", demoClientId: "c1", day });
    expect(gate.check({ ip: "1.1.1.1", demoClientId: "c1", day })).toEqual({
      ok: false,
      reason: "daily_quota_exceeded",
    });
  });

  it("tracks ip and demoClientId independently", () => {
    const gate = new DemoGate({ maxSessionsPerDay: 1 });
    const day = "2026-12-05";
    gate.recordSessionStart({ ip: "1.1.1.1", demoClientId: "a", day });
    expect(gate.check({ ip: "2.2.2.2", demoClientId: "a", day }).ok).toBe(false);
    expect(gate.check({ ip: "1.1.1.1", demoClientId: "b", day }).ok).toBe(false);
  });
});
