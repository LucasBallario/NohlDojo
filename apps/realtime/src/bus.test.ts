import { describe, it, expect } from "vitest";
import { createSessionBuses } from "./bus";

describe("createSessionBuses", () => {
  it("does not deliver coach suggestions on the prospect bus", () => {
    const buses = createSessionBuses();
    const prospectSeen: string[] = [];
    const uiSeen: string[] = [];

    buses.prospectBus.on("message", (m) => prospectSeen.push(m.type));
    buses.uiBus.on("message", (m) => uiSeen.push(m.type));
    buses.forwardCoachToUi();

    buses.coachBus.emit("message", {
      type: "coach.suggestion",
      objectionLabel: "cost",
      suggestion: "Reframe value",
      turnId: "x",
    });

    expect(prospectSeen).toEqual([]);
    expect(uiSeen).toContain("coach.suggestion");
  });

  it("rejects linking coachBus into prospectBus", () => {
    const buses = createSessionBuses();
    expect(() => buses.unsafeBridgeCoachToProspect()).toThrow(/invariant/i);
  });
});
