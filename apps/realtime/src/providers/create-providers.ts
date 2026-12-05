import { loadEnv } from "../env";
import { createDeepgramStt } from "./deepgram-stt";
import { createMockProviders } from "./mocks";
import { createOpenAiLlm } from "./openai-llm";
import { createOpenAiTts } from "./openai-tts";
import type { LlmProvider } from "./llm";
import type { SttProvider } from "./stt";
import type { TtsProvider } from "./tts";

export type AppProviders = {
  stt: SttProvider;
  llm: LlmProvider;
  tts: TtsProvider;
  mode: "mock" | "live";
};

export function createProviders(): AppProviders {
  const env = loadEnv();
  if (env.mockProviders) {
    return { ...createMockProviders(), mode: "mock" };
  }
  return {
    stt: createDeepgramStt(),
    llm: createOpenAiLlm(),
    tts: createOpenAiTts(),
    mode: "live",
  };
}
