import type { ScenarioConfig, TranscriptTurn } from "@nohl-dojo/shared";
import type { LlmProvider } from "../providers/llm";

export type CoachSuggestion = {
  objectionLabel: string;
  suggestion: string;
};

export class CoachAgent {
  constructor(
    private opts: {
      llm: LlmProvider;
      scenario: ScenarioConfig;
      promptVersion: string;
      systemPrompt?: string;
    },
  ) {}

  private systemPrompt(): string {
    if (this.opts.systemPrompt) return this.opts.systemPrompt;
    return `You are a silent live sales coach (${this.opts.promptVersion}) for life insurance calls.
Product: ${this.opts.scenario.product}. Known objections: ${this.opts.scenario.objections
      .map((o) => o.label)
      .join(", ")}.
When the latest prospect turn is an objection, reply JSON only:
{"objectionLabel":"...","suggestion":"..."}
Otherwise {"skip":true}. Never speak to the prospect.`;
  }

  async suggest(input: {
    turns: Array<Pick<TranscriptTurn, "id" | "speaker" | "text">>;
    prospectTurnId: string;
  }): Promise<CoachSuggestion | null> {
    const transcript = input.turns
      .map((t) => `${t.speaker.toUpperCase()}: ${t.text}`)
      .join("\n");
    const raw = await this.opts.llm.complete({
      system: this.systemPrompt(),
      messages: [
        {
          role: "user",
          content: `Transcript:\n${transcript}\n\nProspect turn id: ${input.prospectTurnId}`,
        },
      ],
    });
    try {
      const parsed = JSON.parse(raw) as {
        skip?: boolean;
        objectionLabel?: string;
        suggestion?: string;
      };
      if (parsed.skip || !parsed.suggestion || !parsed.objectionLabel) return null;
      return {
        objectionLabel: parsed.objectionLabel,
        suggestion: parsed.suggestion,
      };
    } catch {
      return null;
    }
  }
}
