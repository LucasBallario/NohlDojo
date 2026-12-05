import type { WebSocket } from "ws";
import type { WsClientMessage } from "@nohl-dojo/shared";
import { createSessionBuses } from "../bus";
import { createProviders } from "../providers/create-providers";
import { ScorecardService } from "../scorecard/scorecard-service";
import { SessionOrchestrator } from "../session/orchestrator";
import type { SessionStore } from "../http/sessions";

const scorecards = new Map<string, unknown>();

export function getScorecard(sessionId: string) {
  return scorecards.get(sessionId) ?? null;
}

export function attachSessionSocket(input: {
  socket: WebSocket;
  sessionId: string;
  store: SessionStore;
}): void {
  const entry = input.store.get(input.sessionId);
  if (!entry || entry.session.getStatus() !== "live") {
    input.socket.send(JSON.stringify({ type: "error", stage: "ws", message: "session_not_live" }));
    input.socket.close();
    return;
  }

  const buses = createSessionBuses();
  const providers = createProviders();
  const orch = new SessionOrchestrator({
    session: entry.session,
    buses,
    providers,
    scenario: entry.scenario,
    coachEnabled: entry.coachEnabled,
  });

  const send = (msg: unknown) => {
    if (input.socket.readyState === input.socket.OPEN) {
      input.socket.send(JSON.stringify(msg));
    }
  };

  send({
    type: "session.ready",
    sessionId: entry.session.sessionId,
    traceId: entry.session.traceId,
    providerMode: providers.mode,
  });

  buses.uiBus.on("message", (m) => send(m));

  let handlingFinal = false;
  const stt = providers.stt.startStream({
    onPartial: (text) => send({ type: "transcript.partial", speaker: "rep", text }),
    onFinal: (final) => {
      if (!final.text.trim() || handlingFinal) return;
      handlingFinal = true;
      // Show the rep line immediately so the UI stays chronological
      // (prospect reply is emitted later by the orchestrator).
      const pendingRepId = `rep-${final.endedAtMs}`;
      send({
        type: "transcript.final",
        turnId: pendingRepId,
        speaker: "rep",
        text: final.text,
        startedAtMs: final.startedAtMs,
        endedAtMs: final.endedAtMs,
      });
      void orch
        .handleRepFinal({ text: final.text, atMs: final.endedAtMs })
        .then(() => {
          const lastRep = entry.session.getTurns().filter((t) => t.speaker === "rep").at(-1);
          if (lastRep && lastRep.id !== pendingRepId) {
            send({
              type: "transcript.final",
              turnId: lastRep.id,
              speaker: "rep",
              text: lastRep.text,
              startedAtMs: lastRep.startedAtMs,
              endedAtMs: lastRep.endedAtMs,
              replacesTurnId: pendingRepId,
            });
          }
        })
        .catch((err) => {
          send({
            type: "error",
            stage: "orchestrator",
            message: err instanceof Error ? err.message : "orchestrator_error",
          });
        })
        .finally(() => {
          handlingFinal = false;
        });
    },
    onError: (err) => send({ type: "error", stage: "stt", message: err.message }),
  });

  input.socket.on("message", (raw) => {
    let msg: WsClientMessage;
    try {
      msg = JSON.parse(String(raw)) as WsClientMessage;
    } catch {
      return;
    }
    if (msg.type === "audio.pcm16") {
      stt.sendPcm16(Buffer.from(msg.dataBase64, "base64"));
      // Only mock STT needs explicit flush; Deepgram endpoints on silence.
      if (providers.mode === "mock") void stt.flushForTest?.();
    } else if (msg.type === "control.barge_in") {
      orch.bargeIn();
    } else if (msg.type === "control.ping") {
      send({ type: "control.pong", t: msg.t });
    } else if (msg.type === "control.end_call") {
      void (async () => {
        entry.session.endCall();
        const scorecard = await new ScorecardService({ llm: providers.llm }).score({
          turns: entry.session.getTurns(),
          traces: orch.tracer.snapshot(),
          scenario: entry.scenario,
        });
        scorecards.set(input.sessionId, scorecard);
        entry.session.completeScoring();
        send({
          type: "session.ended",
          status: "done",
          scorecardReady: true,
        });
        await stt.close();
        input.socket.close();
      })();
    }
  });
}
