import type { LlmMessage, LlmProvider } from "./llm";

export function createOpenAiLlm(apiKey = process.env.OPENAI_API_KEY): LlmProvider {
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for live LLM");
  }
  return {
    async complete({ system, messages }) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "system", content: system }, ...messages],
          temperature: 0.6,
        }),
      });
      if (!res.ok) throw new Error(`OpenAI LLM error: ${res.status}`);
      const data = (await res.json()) as {
        choices: Array<{ message: { content: string } }>;
      };
      return data.choices[0]?.message.content ?? "";
    },
    async stream({ system, messages, onToken }) {
      const text = await this.complete({ system, messages });
      for (const ch of text) onToken(ch);
      return text;
    },
  };
}

export type { LlmMessage };
