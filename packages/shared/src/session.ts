export type SessionStatus = "idle" | "live" | "scoring" | "done" | "degraded";

export type TurnSpeaker = "rep" | "prospect";

export type TranscriptTurn = {
  id: string;
  speaker: TurnSpeaker;
  text: string;
  startedAtMs: number;
  endedAtMs: number;
  truncated?: boolean;
};
