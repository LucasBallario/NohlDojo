import type { ScenarioConfig } from "@nohl-dojo/shared";
import { createSessionBuses } from "../bus";
import { ProspectAgent } from "../agents/prospect-agent";
import { CoachAgent } from "../agents/coach-agent";
import type { LlmProvider } from "../providers/llm";
import type { SttProvider } from "../providers/stt";
import type { TtsProvider } from "../providers/tts";
import { LatencyTracer } from "../tracing/latency-tracer";
import { CallSession } from "./call-session";

export type SessionOrchestratorDeps = {
  session: CallSession;
  buses: ReturnType<typeof createSessionBuses>;
  providers: { stt: SttProvider; llm: LlmProvider; tts: TtsProvider };
  scenario: ScenarioConfig;
  coachEnabled: boolean;
};

export class SessionOrchestrator {
  readonly tracer = new LatencyTracer();
  readonly session: CallSession;
  private buses: ReturnType<typeof createSessionBuses>;
  private providers: SessionOrchestratorDeps["providers"];
  private coachEnabled: boolean;
  private prospectAgent: ProspectAgent;
  private coachAgent: CoachAgent;
  private abort: AbortController | null = null;
  private audioSeq = 0;

  constructor(deps: SessionOrchestratorDeps) {
    this.session = deps.session;
    this.buses = deps.buses;
    this.providers = deps.providers;
    this.coachEnabled = deps.coachEnabled;
    this.prospectAgent = new ProspectAgent({ llm: deps.providers.llm, scenario: deps.scenario });
    this.coachAgent = new CoachAgent({
      llm: deps.providers.llm,
      scenario: deps.scenario,
      promptVersion: "coach-v1",
    });
    this.buses.forwardCoachToUi();
  }

  async handleRepFinal(input: { text: string; atMs: number }): Promise<void> {
    this.tracer.mark("stt_done", input.atMs);
    this.session.addRepFinal(input);

    this.abort?.abort();
    this.abort = new AbortController();
    const signal = this.abort.signal;

    this.session.beginProspectSpeak({ atMs: Date.now() });
    this.tracer.mark("llm_first_token");

    const history = this.session
      .getTurns()
      .filter((t) => t.text.length > 0 || t.speaker === "rep");
    const { text: finalText } = await this.prospectAgent.respond({ turns: history });

    if (signal.aborted) {
      this.session.bargeIn({ atMs: Date.now() });
      return;
    }

    let firstAudio = false;
    await this.providers.tts.synthesizeStream({
      text: finalText,
      signal,
      onPcm16: (chunk) => {
        if (signal.aborted) return;
        if (!firstAudio) {
          firstAudio = true;
          this.tracer.mark("tts_first_audio");
        }
        this.buses.uiBus.emit("message", {
          type: "audio.pcm16",
          dataBase64: chunk.toString("base64"),
          seq: this.audioSeq++,
        });
      },
    });

    if (signal.aborted) {
      this.session.bargeIn({ atMs: Date.now() });
      return;
    }

    const ended = this.session.endProspectSpeak({
      text: finalText,
      atMs: Date.now(),
    });
    this.tracer.mark("tts_done");

    this.buses.uiBus.emit("message", {
      type: "transcript.final",
      turnId: ended.id,
      speaker: "prospect",
      text: ended.text,
      startedAtMs: ended.startedAtMs,
      endedAtMs: ended.endedAtMs,
    });
    this.buses.uiBus.emit("message", { type: "prospect_turn_end", turnId: ended.id });

    if (this.coachEnabled) {
      try {
        const suggestion = await this.coachAgent.suggest({
          turns: this.session.getTurns(),
          prospectTurnId: ended.id,
        });
        if (suggestion) {
          this.buses.coachBus.emit("message", {
            type: "coach.suggestion",
            objectionLabel: suggestion.objectionLabel,
            suggestion: suggestion.suggestion,
            turnId: ended.id,
          });
        }
      } catch (err) {
        this.buses.coachBus.emit("message", {
          type: "coach.unavailable",
          reason: err instanceof Error ? err.message : "coach_failed",
        });
      }
    }
  }

  bargeIn(atMs = Date.now()): void {
    this.abort?.abort();
    this.session.bargeIn({ atMs });
  }
}
