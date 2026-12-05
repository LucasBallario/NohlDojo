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
    return `You are a silent live sales coach (${this.opts.promptVersion}) for life insurance phone calls.
Product focus: ${this.opts.scenario.product}.
Configured objections: ${this.opts.scenario.objections.map((o) => o.label).join(", ")}.

After each prospect turn, help the rep. Prefer coaching over skipping.
Treat as coachable: cost concerns, spouse deferral, already insured, being busy/no time, skepticism, "make it quick", confusion, brush-offs.
Only skip for pure greetings like "hello" / "who's this?" with no resistance yet.

Reply JSON only, no markdown:
{"objectionLabel":"short label","suggestion":"one concrete sentence the rep should say next"}
or {"skip":true}

Never address the prospect. Coach only the rep.`;
  }

  async suggest(input: {
    turns: Array<Pick<TranscriptTurn, "id" | "speaker" | "text">>;
    prospectTurnId: string;
  }): Promise<CoachSuggestion | null> {
    const prospect = input.turns.find((t) => t.id === input.prospectTurnId);
    const transcript = input.turns
      .map((t) => `${t.speaker.toUpperCase()}: ${t.text}`)
      .join("\n");
    const raw = await this.opts.llm.complete({
      system: this.systemPrompt(),
      messages: [
        {
          role: "user",
          content: `Transcript:\n${transcript}\n\nLatest prospect line: "${prospect?.text ?? ""}"\nReturn JSON now.`,
        },
      ],
    });
    try {
      const cleaned = raw.replace(/```json\n?|```/g, "").trim();
      const parsed = JSON.parse(cleaned) as {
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
