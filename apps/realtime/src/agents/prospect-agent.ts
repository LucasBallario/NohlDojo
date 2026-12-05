import type { ScenarioConfig, TranscriptTurn } from "@nohl-dojo/shared";
import type { LlmProvider } from "../providers/llm";

export class ProspectAgent {
  constructor(
    private opts: {
      llm: LlmProvider;
      scenario: ScenarioConfig;
    },
  ) {}

  private systemPrompt(): string {
    const { product, personality, difficulty, objections } = this.opts.scenario;
    return `You are the PROSPECT (the customer) on a life-insurance sales phone call. The other person is the sales rep selling ${product}.

CRITICAL RULES:
- You are NOT the sales agent. Never pitch products, never say you are calling from an insurance company, never ask the rep about their needs.
- You answer as a busy potential buyer. Short spoken replies only (1-3 sentences).
- Personality: ${personality}. Difficulty: ${difficulty}.
- Raise these objections naturally when it fits: ${objections
      .map((o) => `${o.label} (${o.promptHint})`)
      .join("; ")}.
- If the rep just greets you, respond like a real person on the phone (e.g. "Yeah, who's this?" / "I only have a minute").
- Output only what you would say out loud. No stage directions, no labels.`;
  }

  async respond(input: { turns: Array<Pick<TranscriptTurn, "speaker" | "text">> }): Promise<{
    text: string;
  }> {
    const completed = input.turns.filter((t) => t.text.trim().length > 0);
    const transcript = completed
      .map((t) => `${t.speaker === "rep" ? "SALES_REP" : "PROSPECT"}: ${t.text}`)
      .join("\n");
    const text = await this.opts.llm.complete({
      system: this.systemPrompt(),
      messages: [
        {
          role: "user",
          content: `Call transcript so far:\n${transcript}\n\nReply as PROSPECT only. Next line:`,
        },
      ],
    });
    return {
      text: text
        .replace(/^(PROSPECT|Prospect)\s*:\s*/i, "")
        .replace(/^["']|["']$/g, "")
        .trim(),
    };
  }
}
