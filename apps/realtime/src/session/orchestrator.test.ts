import { describe, it, expect } from "vitest";
import { buildScenarioConfig } from "@nohl-dojo/shared";
import { createSessionBuses } from "../bus";
import { createMockProviders } from "../providers/mocks";
import { CallSession } from "./call-session";
import { SessionOrchestrator } from "./orchestrator";

const scenario = buildScenarioConfig({
  product: "term_life",
  personality: "skeptical",
  difficulty: "hard",
  objectionIds: ["no_money"],
});

describe("SessionOrchestrator", () => {
  it("runs STT→prospect→TTS and sends coach only to uiBus", async () => {
    const buses = createSessionBuses();
    const prospectMsgs: string[] = [];
    const uiMsgs: string[] = [];
    buses.prospectBus.on("message", (m) => prospectMsgs.push(m.type));
    buses.uiBus.on("message", (m) => uiMsgs.push(m.type));

    const orch = new SessionOrchestrator({
      session: new CallSession({ sessionId: "s", traceId: "t", maxDurationMs: 60_000 }),
      buses,
      providers: createMockProviders(),
      scenario,
      coachEnabled: true,
    });
    orch.session.start();
    await orch.handleRepFinal({ text: "Hi Dana, calling about life insurance.", atMs: 1 });

    expect(uiMsgs).toContain("coach.suggestion");
    expect(prospectMsgs).not.toContain("coach.suggestion");
    expect(orch.tracer.stages()).toEqual(
      expect.arrayContaining(["stt_done", "llm_first_token", "tts_first_audio", "tts_done"]),
    );
  });

  it("barge-in cancels prospect TTS", async () => {
    const buses = createSessionBuses();
    const slowTts = {
      ...createMockProviders(),
      tts: {
        async synthesizeStream({
          signal,
          onPcm16,
        }: {
          text: string;
          onPcm16: (chunk: Buffer) => void;
          signal?: AbortSignal;
        }) {
          onPcm16(Buffer.alloc(32));
          await new Promise((r) => setTimeout(r, 50));
          if (signal?.aborted) return;
          onPcm16(Buffer.alloc(32));
        },
      },
    };

    const orch = new SessionOrchestrator({
      session: new CallSession({ sessionId: "s", traceId: "t", maxDurationMs: 60_000 }),
      buses,
      providers: slowTts,
      scenario,
      coachEnabled: false,
    });
    orch.session.start();
    const pending = orch.handleRepFinal({ text: "Hello", atMs: 1 });
    orch.bargeIn(2);
    await pending;
    const prospect = orch.session.getTurns().find((t) => t.speaker === "prospect");
    expect(prospect?.truncated).toBe(true);
  });
});
