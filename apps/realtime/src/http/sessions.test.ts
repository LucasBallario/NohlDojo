import { describe, it, expect } from "vitest";
import { DemoGate } from "../demo-gate";
import { createSessionStore, handleCreateSession } from "./sessions";

describe("handleCreateSession", () => {
  it("creates a session and returns wsPath", () => {
    const gate = new DemoGate({ maxSessionsPerDay: 5 });
    const store = createSessionStore();
    const res = handleCreateSession({
      body: {
        demoClientId: "c1",
        scenario: {
          product: "term_life",
          personality: "skeptical",
          difficulty: "hard",
          objectionIds: ["no_money"],
          coachEnabled: true,
        },
      },
      ip: "1.1.1.1",
      gate,
      store,
      maxCallSeconds: 480,
      day: "2026-12-05",
    });
    expect(res.status).toBe(201);
    const body = res.body as { sessionId: string; wsPath: string };
    expect(body.sessionId).toBeTruthy();
    expect(body.wsPath).toContain(body.sessionId);
  });

  it("returns 429 when quota exceeded", () => {
    const gate = new DemoGate({ maxSessionsPerDay: 1 });
    const store = createSessionStore();
    const args = {
      body: {
        demoClientId: "c1",
        scenario: {
          product: "term_life" as const,
          personality: "skeptical" as const,
          difficulty: "hard" as const,
          objectionIds: ["no_money"],
          coachEnabled: true,
        },
      },
      ip: "1.1.1.1",
      gate,
      store,
      maxCallSeconds: 480,
      day: "2026-12-05",
    };
    expect(handleCreateSession(args).status).toBe(201);
    expect(handleCreateSession(args).status).toBe(429);
  });
});
