import type { ScenarioConfig, Scorecard, TranscriptTurn } from "@nohl-dojo/shared";
import type { LlmProvider } from "../providers/llm";

const FILLER_RE = /\b(um|uh|like|you know)\b/gi;

export class ScorecardService {
  constructor(private opts: { llm: LlmProvider }) {}

  private objectiveMetrics(turns: TranscriptTurn[]) {
    let repMs = 0;
    let prospectMs = 0;
    let fillers = 0;
    for (const t of turns) {
      const dur = Math.max(0, t.endedAtMs - t.startedAtMs);
      if (t.speaker === "rep") {
        repMs += dur;
        fillers += (t.text.match(FILLER_RE) ?? []).length;
      } else {
        prospectMs += dur;
      }
    }
    const durationMs =
      turns.length === 0
        ? 0
        : Math.max(...turns.map((t) => t.endedAtMs)) - Math.min(...turns.map((t) => t.startedAtMs));
    return {
      talkListenRatio: prospectMs === 0 ? repMs : repMs / prospectMs,
      fillerWordCount: fillers,
      durationMs,
      avgResponseLatencyMs: 0,
    };
  }

  async score(input: {
    turns: TranscriptTurn[];
    traces: Array<{ stage: string; atMs: number }>;
    scenario: ScenarioConfig;
  }): Promise<Scorecard> {
    const objective = this.objectiveMetrics(input.turns);
    const sttDone = input.traces.filter((t) => t.stage === "stt_done");
    const ttsFirst = input.traces.filter((t) => t.stage === "tts_first_audio");
    const latencies: number[] = [];
    for (let i = 0; i < Math.min(sttDone.length, ttsFirst.length); i++) {
      latencies.push(ttsFirst[i]!.atMs - sttDone[i]!.atMs);
    }
    const avgResponseLatencyMs =
      latencies.length === 0 ? 0 : latencies.reduce((a, b) => a + b, 0) / latencies.length;

    const transcript = input.turns
      .map((t) => `${t.id}|${t.speaker}: ${t.text}`)
      .join("\n");
    const raw = await this.opts.llm.complete({
      system: "scorecard rubric JSON only",
      messages: [
        {
          role: "user",
          content: `Scenario: ${JSON.stringify(input.scenario)}\nTranscript:\n${transcript}`,
        },
      ],
    });

    let dimensions = {
      discovery: 50,
      objection_handling: 50,
      pitch_clarity: 50,
      close_attempt: 50,
    };
    let keyMoments: Scorecard["keyMoments"] = [];
    let nextActions: string[] = ["Practice again with coach off"];

    try {
      const parsed = JSON.parse(raw) as {
        dimensions?: Scorecard["dimensions"];
        keyMoments?: Array<{ turnId: string; summary: string; betterResponse: string }>;
        nextActions?: string[];
      };
      if (parsed.dimensions) dimensions = parsed.dimensions;
      if (parsed.keyMoments) {
        keyMoments = parsed.keyMoments.map((k) => {
          const turn = input.turns.find((t) => t.id === k.turnId);
          return {
            turnId: k.turnId,
            timestampMs: turn?.startedAtMs ?? 0,
            summary: k.summary,
            betterResponse: k.betterResponse,
          };
        });
      }
      if (parsed.nextActions?.length) nextActions = parsed.nextActions;
    } catch {
      // keep defaults
    }

    if (keyMoments.length === 0) {
      const prospect = input.turns.find((t) => t.speaker === "prospect");
      if (prospect) {
        keyMoments = [
          {
            turnId: prospect.id,
            timestampMs: prospect.startedAtMs,
            summary: "Review how you handled this prospect turn",
            betterResponse: "Acknowledge, ask a clarifying question, then reframe value.",
          },
        ];
      }
    }

    return {
      dimensions,
      talkListenRatio: objective.talkListenRatio,
      avgResponseLatencyMs,
      fillerWordCount: objective.fillerWordCount,
      durationMs: objective.durationMs,
      keyMoments,
      nextActions,
    };
  }
}
