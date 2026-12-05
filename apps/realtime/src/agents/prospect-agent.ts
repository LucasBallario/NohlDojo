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
    const difficultyGuide =
      difficulty === "easy"
        ? "Be approachable. You can be interrupted and still listen. Ask a simple clarifying question. Raise at most one soft objection later."
        : "Be tougher and more skeptical. Push back, but still stay on the call for several turns. Do not hang up or shut the conversation down on the first reply.";

    const personalityGuide: Record<ScenarioConfig["personality"], string> = {
      skeptical: "Doubt claims and ask for proof, but stay curious enough to keep talking.",
      rushed: "Sound busy and ask them to get to the point — then still give a short opening if they are clear.",
      friendly_unsure: "Be polite and warm, but uncertain. You need help understanding whether you need coverage.",
    };

    return `You are the PROSPECT (customer / lead) on a phone call about ${product.replace("_", " ")}.
A sales rep is talking to you. You are NOT the rep.

Role goals for this practice simulator:
- Give the rep something useful to practice: greetings, discovery, handling objections, a soft close.
- Stay in a real conversation for multiple turns. Never end the call unilaterally.
- When the rep mentions insurance / coverage / protecting family, engage that topic (even if briefly or skeptically).
- Use these objections when natural (do not dump them all at once): ${objections
      .map((o) => `"${o.label}" — ${o.promptHint}`)
      .join("; ")}.

Personality (${personality}): ${personalityGuide[personality]}
Difficulty (${difficulty}): ${difficultyGuide}

Style:
- 1-2 short spoken sentences. Sound like a real person on the phone.
- Never pitch products. Never pretend you work at an insurance company.
- Output only dialogue — no labels, no stage directions.`;
  }

  async respond(input: { turns: Array<Pick<TranscriptTurn, "speaker" | "text">> }): Promise<{
    text: string;
  }> {
    const completed = input.turns.filter((t) => t.text.trim().length > 0);
    const transcript = completed
      .map((t) => `${t.speaker === "rep" ? "SALES_REP" : "PROSPECT"}: ${t.text}`)
      .join("\n");
    const turnCount = completed.filter((t) => t.speaker === "prospect").length;
    const text = await this.opts.llm.complete({
      system: this.systemPrompt(),
      messages: [
        {
          role: "user",
          content: `Call transcript so far:\n${transcript}\n\nThis will be prospect reply #${turnCount + 1}.
If the rep just said hello, ask who they are — then stay open.
If they mentioned insurance, react to that specifically (question, doubt, or mild interest) — do not only say you are busy.
Reply as PROSPECT only:`,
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
