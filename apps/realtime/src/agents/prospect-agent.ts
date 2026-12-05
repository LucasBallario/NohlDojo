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
    return `You are a life insurance prospect on a sales phone call.
Product being sold: ${product}.
Personality: ${personality}.
Difficulty: ${difficulty}.
Objections you should raise naturally over the call: ${objections
      .map((o) => `${o.label} (${o.promptHint})`)
      .join("; ")}.
Stay in character. Keep replies to 1-3 spoken sentences. Do not break character.`;
  }

  async respond(input: { turns: Array<Pick<TranscriptTurn, "speaker" | "text">> }): Promise<{
    text: string;
  }> {
    const messages = input.turns.map((t) => ({
      role: (t.speaker === "rep" ? "user" : "assistant") as "user" | "assistant",
      content: t.text,
    }));
    const text = await this.opts.llm.complete({
      system: this.systemPrompt(),
      messages,
    });
    return { text: text.trim() };
  }
}
