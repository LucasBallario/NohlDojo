import { describe, it, expect } from "vitest";
import { DemoGate } from "../demo-gate";
import { createSessionStore, handleCreateSession } from "../http/sessions";
import { getScorecard } from "./session-socket";

describe("session socket helpers", () => {
  it("starts with no scorecard", () => {
    expect(getScorecard("missing")).toBeNull();
  });

  it("creates a live session ready for ws attach", () => {
    const store = createSessionStore();
    const res = handleCreateSession({
      body: {
        demoClientId: "ws-client",
        scenario: {
          product: "term_life",
          personality: "skeptical",
          difficulty: "easy",
          objectionIds: ["no_money"],
          coachEnabled: true,
        },
      },
      ip: "127.0.0.1",
      gate: new DemoGate({ maxSessionsPerDay: 10 }),
      store,
      maxCallSeconds: 120,
      day: "2026-12-05",
    });
    const body = res.body as { sessionId: string };
    expect(store.get(body.sessionId)?.session.getStatus()).toBe("live");
  });
});
