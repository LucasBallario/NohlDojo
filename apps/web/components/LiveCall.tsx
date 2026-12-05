"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { WsServerMessage } from "@nohl-dojo/shared";
import { realtimeWsUrl } from "@/lib/api";
import { PcmPlayer } from "@/lib/pcm-player";
import { CoachPanel } from "./CoachPanel";
import { Transcript, type TranscriptLine } from "./Transcript";

export function LiveCall({ sessionId, wsPath }: { sessionId: string; wsPath: string }) {
  const router = useRouter();
  const [lines, setLines] = useState<TranscriptLine[]>([]);
  const [suggestions, setSuggestions] = useState<
    Array<{ objectionLabel: string; suggestion: string }>
  >([]);
  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [status, setStatus] = useState("connecting");
  const [providerMode, setProviderMode] = useState<string>("");
  const [seconds, setSeconds] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const seq = useRef(0);
  const lineSeq = useRef(0);
  const playerRef = useRef<PcmPlayer | null>(null);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const ws = new WebSocket(realtimeWsUrl(wsPath));
    wsRef.current = ws;
    playerRef.current = new PcmPlayer(24000);
    void playerRef.current.resume();

    ws.onopen = () => setStatus("live");
    ws.onclose = () => setStatus("ended");
    ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data)) as WsServerMessage & {
        providerMode?: string;
      };
      if (msg.type === "session.ready" && msg.providerMode) {
        setProviderMode(msg.providerMode);
      }
      if (msg.type === "audio.pcm16") {
        playerRef.current?.enqueueBase64(msg.dataBase64);
      }
      if (msg.type === "transcript.partial" && msg.speaker === "rep") {
        setLines((prev) => {
          const withoutPartial = prev.filter((l) => !l.partial);
          return [
            ...withoutPartial,
            {
              id: "partial-rep",
              speaker: "rep",
              text: msg.text,
              partial: true,
              seq: Number.MAX_SAFE_INTEGER,
            },
          ];
        });
      }
      if (msg.type === "transcript.final") {
        const seqNum = ++lineSeq.current;
        setLines((prev) => {
          // Append-only: never reshuffle existing lines (keeps chronological order).
          if (prev.some((l) => l.id === msg.turnId && !l.partial)) return prev;
          return [
            ...prev.filter((l) => !l.partial),
            {
              id: msg.turnId,
              speaker: msg.speaker,
              text: msg.text,
              seq: seqNum,
            },
          ].sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0));
        });
      }
      if (msg.type === "coach.suggestion") {
        setSuggestions((prev) => [
          ...prev,
          { objectionLabel: msg.objectionLabel, suggestion: msg.suggestion },
        ]);
      }
      if (msg.type === "coach.unavailable") setUnavailable(msg.reason);
      if (msg.type === "error") {
        setStatus(`error: ${msg.stage}`);
      }
      if (msg.type === "session.ended" && msg.scorecardReady) {
        router.push(`/scorecard/${sessionId}`);
      }
    };

    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let processor: ScriptProcessorNode | null = null;

    async function startMic() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      ctx = new AudioContext({ sampleRate: 16000 });
      const source = ctx.createMediaStreamSource(stream);
      processor = ctx.createScriptProcessor(4096, 1, 1);
      processor.onaudioprocess = (e) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        const input = e.inputBuffer.getChannelData(0);
        const pcm = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
          const s = Math.max(-1, Math.min(1, input[i]!));
          pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        const bytes = new Uint8Array(pcm.buffer);
        let binary = "";
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
        ws.send(
          JSON.stringify({
            type: "audio.pcm16",
            dataBase64: btoa(binary),
            seq: seq.current++,
          }),
        );
      };
      source.connect(processor);
      processor.connect(ctx.destination);
    }

    void startMic();

    return () => {
      processor?.disconnect();
      ctx?.close();
      stream?.getTracks().forEach((t) => t.stop());
      void playerRef.current?.close();
      ws.close();
    };
  }, [router, sessionId, wsPath]);

  function endCall() {
    wsRef.current?.send(JSON.stringify({ type: "control.end_call" }));
  }

  return (
    <section style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 32, letterSpacing: "-0.04em" }}>Live practice</h1>
          <p style={{ margin: "6px 0 0", color: "var(--color-secondary)" }}>
            {status}
            {providerMode ? ` · ${providerMode}` : ""} · {Math.floor(seconds / 60)}:
            {String(seconds % 60).padStart(2, "0")}
          </p>
        </div>
        <button
          onClick={endCall}
          style={{
            background: "transparent",
            color: "var(--color-primary)",
            border: "1px solid var(--border-strong)",
            borderRadius: "var(--radius-md)",
            height: 48,
            padding: "0 18px",
          }}
        >
          End call
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 18 }}>
        <Transcript lines={lines} />
        <CoachPanel suggestions={suggestions} unavailable={unavailable} />
      </div>
    </section>
  );
}
