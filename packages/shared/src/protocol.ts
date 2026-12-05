import type { ScenarioConfig } from "./scenario";

export type WsClientMessage =
  | { type: "audio.pcm16"; dataBase64: string; seq: number }
  | { type: "control.end_call" }
  | { type: "control.barge_in" }
  | { type: "control.ping"; t: number };

export type WsServerMessage =
  | { type: "session.ready"; sessionId: string; traceId: string; providerMode?: "mock" | "live" }
  | { type: "transcript.partial"; speaker: "rep" | "prospect"; text: string }
  | {
      type: "transcript.final";
      turnId: string;
      speaker: "rep" | "prospect";
      text: string;
      startedAtMs: number;
      endedAtMs: number;
      replacesTurnId?: string;
    }
  | { type: "audio.pcm16"; dataBase64: string; seq: number }
  | {
      type: "coach.suggestion";
      objectionLabel: string;
      suggestion: string;
      turnId: string;
    }
  | { type: "coach.unavailable"; reason: string }
  | { type: "ui.nudge"; message: string }
  | { type: "session.ended"; status: "done" | "degraded"; scorecardReady: boolean }
  | { type: "error"; stage: string; message: string }
  | { type: "control.pong"; t: number };

export type CreateSessionRequest = {
  scenario: Omit<ScenarioConfig, "objections"> & { objectionIds: string[] };
  demoClientId: string;
};

export type CreateSessionResponse = {
  sessionId: string;
  traceId: string;
  wsPath: string;
};
