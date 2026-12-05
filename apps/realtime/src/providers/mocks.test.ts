import { describe, it, expect } from "vitest";
import { createMockProviders } from "./mocks";

describe("mock providers", () => {
  it("STT emits a final after pcm frames", async () => {
    const { stt } = createMockProviders();
    const finals: string[] = [];
    const stream = stt.startStream({
      onPartial: () => {},
      onFinal: (t) => finals.push(t.text),
      onError: () => {},
    });
    stream.sendPcm16(Buffer.alloc(320));
    await stream.flushForTest?.();
    expect(finals[0]).toMatch(/hello/i);
    await stream.close();
  });

  it("LLM returns deterministic coach JSON", async () => {
    const { llm } = createMockProviders();
    const out = await llm.complete({
      system: "coach",
      messages: [{ role: "user", content: "prospect objected about money" }],
    });
    expect(out).toContain("suggestion");
  });
});
