export type LlmMessage = { role: "system" | "user" | "assistant"; content: string };

export type LlmProvider = {
  complete: (input: { system: string; messages: LlmMessage[] }) => Promise<string>;
  stream: (input: {
    system: string;
    messages: LlmMessage[];
    onToken: (token: string) => void;
  }) => Promise<string>;
};
