import { describe, it, expect } from "vitest";
import { CallSession } from "./call-session";

describe("CallSession", () => {
  it("starts in live and accepts rep finals", () => {
    const s = new CallSession({ sessionId: "s1", traceId: "t1", maxDurationMs: 60_000 });
    s.start();
    expect(s.getStatus()).toBe("live");
    const turn = s.addRepFinal({ text: "Hi, is this Dana?", atMs: 1000 });
    expect(turn.speaker).toBe("rep");
    expect(s.getTurns()).toHaveLength(1);
  });

  it("tracks prospect turn and barge-in truncation", () => {
    const s = new CallSession({ sessionId: "s1", traceId: "t1", maxDurationMs: 60_000 });
    s.start();
    s.addRepFinal({ text: "Hello", atMs: 100 });
    s.beginProspectSpeak({ atMs: 200 });
    s.bargeIn({ atMs: 250 });
    const turns = s.getTurns();
    const prospect = turns.find((t) => t.speaker === "prospect");
    expect(prospect?.truncated).toBe(true);
  });

  it("transitions live → scoring → done", () => {
    const s = new CallSession({ sessionId: "s1", traceId: "t1", maxDurationMs: 60_000 });
    s.start();
    s.endCall();
    expect(s.getStatus()).toBe("scoring");
    s.completeScoring();
    expect(s.getStatus()).toBe("done");
  });

  it("rejects turns after endCall", () => {
    const s = new CallSession({ sessionId: "s1", traceId: "t1", maxDurationMs: 60_000 });
    s.start();
    s.endCall();
    expect(() => s.addRepFinal({ text: "late", atMs: 9 })).toThrow(/not live/i);
  });
});
