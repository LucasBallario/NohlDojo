import type { TtsProvider } from "./tts";

export function createOpenAiTts(apiKey = process.env.OPENAI_API_KEY): TtsProvider {
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for live TTS");
  }
  return {
    async synthesizeStream({ text, onPcm16, signal }) {
      const res = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini-tts",
          voice: "alloy",
          input: text,
          response_format: "pcm",
        }),
        signal,
      });
      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`OpenAI TTS error: ${res.status} ${detail}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const chunkSize = 4800; // ~100ms at 24kHz mono pcm16
      for (let i = 0; i < buf.length; i += chunkSize) {
        if (signal?.aborted) return;
        onPcm16(buf.subarray(i, i + chunkSize));
      }
    },
  };
}
