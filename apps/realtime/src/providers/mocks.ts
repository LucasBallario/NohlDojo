import type { LlmProvider } from "./llm";
import type { SttProvider } from "./stt";
import type { TtsProvider } from "./tts";

export function createMockProviders(): {
  stt: SttProvider;
  llm: LlmProvider;
  tts: TtsProvider;
} {
  const stt: SttProvider = {
    startStream({ onPartial, onFinal }) {
      let pending = false;
      return {
        sendPcm16() {
          pending = true;
          onPartial("hello");
        },
        async flushForTest() {
          if (!pending) return;
          pending = false;
          const now = Date.now();
          onFinal({ text: "Hello, is this Dana?", startedAtMs: now - 500, endedAtMs: now });
        },
        async close() {},
      };
    },
  };

  const llm: LlmProvider = {
    async complete({ system, messages }) {
      const last = messages[messages.length - 1]?.content ?? "";
      if (system.includes("coach") || last.toLowerCase().includes("object")) {
        return JSON.stringify({
          objectionLabel: "I don't have the money",
          suggestion: "Acknowledge the budget concern, then reframe the daily cost.",
        });
      }
      if (system.includes("scorecard") || system.includes("rubric")) {
        return JSON.stringify({
          dimensions: {
            discovery: 70,
            objection_handling: 65,
            pitch_clarity: 75,
            close_attempt: 55,
          },
          keyMoments: [
            {
              turnId: "2",
              summary: "Cost objection was soft",
              betterResponse: "Ask what budget range feels comfortable.",
            },
          ],
          nextActions: ["Practice cost reframe", "Attempt a soft close"],
        });
      }
      return "I already have coverage through work, so I'm not sure I need this.";
    },
    async stream({ system, messages, onToken }) {
      const text = await this.complete({ system, messages });
      for (const ch of text) onToken(ch);
      return text;
    },
  };

  const tts: TtsProvider = {
    async synthesizeStream({ text, onPcm16, signal }) {
      if (signal?.aborted) return;
      onPcm16(Buffer.from(text.slice(0, 16)));
      onPcm16(Buffer.alloc(320));
    },
  };

  return { stt, llm, tts };
}
