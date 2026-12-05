export function loadEnv() {
  return {
    port: Number(process.env.REALTIME_PORT ?? 8080),
    databaseUrl: process.env.DATABASE_URL ?? "",
    maxSessionsPerDay: Number(process.env.DEMO_MAX_SESSIONS_PER_DAY ?? 20),
    maxCallSeconds: Number(process.env.DEMO_MAX_CALL_SECONDS ?? 480),
    mockProviders: process.env.MOCK_PROVIDERS === "1" || !process.env.OPENAI_API_KEY,
    webOrigin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
  };
}
