import type { SttProvider, SttStream } from "./stt";

/** Live Deepgram streaming — thin wrapper; mock STT remains default without keys. */
export function createDeepgramStt(apiKey = process.env.DEEPGRAM_API_KEY): SttProvider {
  if (!apiKey) {
    throw new Error("DEEPGRAM_API_KEY is required for live STT");
  }
  return {
    startStream({ onPartial, onFinal, onError }): SttStream {
      // Placeholder wiring: production should open Deepgram live WS and forward PCM.
      // Kept explicit so MOCK_PROVIDERS=1 stays the default demo path.
      onError(new Error("Deepgram live WS not wired in this build — use MOCK_PROVIDERS=1"));
      return {
        sendPcm16() {},
        async close() {},
        async flushForTest() {
          onPartial("");
          onFinal({ text: "", startedAtMs: Date.now(), endedAtMs: Date.now() });
        },
      };
    },
  };
}
