import WebSocket from "ws";
import type { SttProvider, SttStream } from "./stt";

type DeepgramMsg = {
  type?: string;
  is_final?: boolean;
  speech_final?: boolean;
  channel?: {
    alternatives?: Array<{ transcript?: string }>;
  };
};

export function createDeepgramStt(apiKey = process.env.DEEPGRAM_API_KEY): SttProvider {
  if (!apiKey) {
    throw new Error("DEEPGRAM_API_KEY is required for live STT");
  }

  return {
    startStream({ onPartial, onFinal, onError }): SttStream {
      const url =
        "wss://api.deepgram.com/v1/listen?encoding=linear16&sample_rate=16000&channels=1&model=nova-2&punctuate=true&interim_results=true&endpointing=300";
      const dg = new WebSocket(url, {
        headers: { Authorization: `Token ${apiKey}` },
      });

      let opened = false;
      const queue: Buffer[] = [];
      let turnStartedAt = Date.now();

      dg.on("open", () => {
        opened = true;
        for (const chunk of queue.splice(0)) dg.send(chunk);
      });

      dg.on("message", (raw) => {
        try {
          const msg = JSON.parse(String(raw)) as DeepgramMsg;
          const text = msg.channel?.alternatives?.[0]?.transcript?.trim() ?? "";
          if (!text) return;
          if (msg.is_final || msg.speech_final) {
            const endedAtMs = Date.now();
            onFinal({ text, startedAtMs: turnStartedAt, endedAtMs });
            turnStartedAt = endedAtMs;
          } else {
            onPartial(text);
          }
        } catch (err) {
          onError(err instanceof Error ? err : new Error("deepgram_parse_error"));
        }
      });

      dg.on("error", (err) => onError(err instanceof Error ? err : new Error(String(err))));

      return {
        sendPcm16(chunk) {
          if (!opened) {
            queue.push(chunk);
            return;
          }
          if (dg.readyState === WebSocket.OPEN) dg.send(chunk);
        },
        async close() {
          if (dg.readyState === WebSocket.OPEN) {
            dg.send(JSON.stringify({ type: "CloseStream" }));
            dg.close();
          }
        },
      };
    },
  };
}
