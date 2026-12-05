import { randomUUID } from "node:crypto";
import type { SessionStatus, TranscriptTurn } from "@nohl-dojo/shared";

export type CallSessionInit = {
  sessionId: string;
  traceId: string;
  maxDurationMs: number;
};

export class CallSession {
  readonly sessionId: string;
  readonly traceId: string;
  readonly maxDurationMs: number;
  private status: SessionStatus = "idle";
  private turns: TranscriptTurn[] = [];
  private prospectOpen: { turnId: string; startedAtMs: number } | null = null;
  private startedAtMs: number | null = null;

  constructor(init: CallSessionInit) {
    this.sessionId = init.sessionId;
    this.traceId = init.traceId;
    this.maxDurationMs = init.maxDurationMs;
  }

  getStatus(): SessionStatus {
    return this.status;
  }

  getTurns(): TranscriptTurn[] {
    return [...this.turns];
  }

  start(atMs = Date.now()): void {
    if (this.status !== "idle") throw new Error("Session already started");
    this.status = "live";
    this.startedAtMs = atMs;
  }

  private assertLive(): void {
    if (this.status !== "live") throw new Error("Session not live");
  }

  addRepFinal(input: { text: string; atMs: number }): TranscriptTurn {
    this.assertLive();
    const turn: TranscriptTurn = {
      id: randomUUID(),
      speaker: "rep",
      text: input.text,
      startedAtMs: input.atMs,
      endedAtMs: input.atMs,
    };
    this.turns.push(turn);
    return turn;
  }

  beginProspectSpeak(input: { atMs: number; text?: string }): TranscriptTurn {
    this.assertLive();
    const turn: TranscriptTurn = {
      id: randomUUID(),
      speaker: "prospect",
      text: input.text ?? "",
      startedAtMs: input.atMs,
      endedAtMs: input.atMs,
    };
    this.prospectOpen = { turnId: turn.id, startedAtMs: input.atMs };
    this.turns.push(turn);
    return turn;
  }

  endProspectSpeak(input: { text: string; atMs: number }): TranscriptTurn {
    this.assertLive();
    if (!this.prospectOpen) throw new Error("No open prospect turn");
    const turn = this.turns.find((t) => t.id === this.prospectOpen!.turnId);
    if (!turn) throw new Error("Missing prospect turn");
    turn.text = input.text;
    turn.endedAtMs = input.atMs;
    this.prospectOpen = null;
    return turn;
  }

  bargeIn(input: { atMs: number }): void {
    this.assertLive();
    if (!this.prospectOpen) return;
    const turn = this.turns.find((t) => t.id === this.prospectOpen!.turnId);
    if (turn) {
      turn.truncated = true;
      turn.endedAtMs = input.atMs;
    }
    this.prospectOpen = null;
  }

  endCall(): void {
    this.assertLive();
    if (this.prospectOpen) this.bargeIn({ atMs: Date.now() });
    this.status = "scoring";
  }

  completeScoring(): void {
    if (this.status === "degraded") return;
    if (this.status !== "scoring") throw new Error("Not scoring");
    this.status = "done";
  }

  markDegraded(): void {
    this.status = "degraded";
  }

  isPastMaxDuration(nowMs = Date.now()): boolean {
    if (this.startedAtMs == null) return false;
    return nowMs - this.startedAtMs >= this.maxDurationMs;
  }
}
