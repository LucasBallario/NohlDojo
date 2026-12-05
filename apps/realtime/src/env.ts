export function loadEnv() {
  const hasOpenAi = Boolean(process.env.OPENAI_API_KEY);
  const hasDeepgram = Boolean(process.env.DEEPGRAM_API_KEY);
  const forceMock = process.env.MOCK_PROVIDERS === "1";
  const forceLive = process.env.MOCK_PROVIDERS === "0";

  return {
    port: Number(process.env.PORT ?? process.env.REALTIME_PORT ?? 8080),
    databaseUrl: process.env.DATABASE_URL ?? "",
    maxSessionsPerDay: Number(process.env.DEMO_MAX_SESSIONS_PER_DAY ?? 20),
    maxCallSeconds: Number(process.env.DEMO_MAX_CALL_SECONDS ?? 480),
    mockProviders: forceMock || (!forceLive && !(hasOpenAi && hasDeepgram)),
    webOrigin: (process.env.WEB_ORIGIN ?? "http://localhost:3000").replace(/\/$/, ""),
  };
}

