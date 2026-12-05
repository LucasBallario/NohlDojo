import { config as loadDotenv } from "dotenv";
import { resolve } from "node:path";
import { createServer } from "node:http";
import { WebSocketServer } from "ws";
import { loadEnv } from "./env";
import { DemoGate } from "./demo-gate";
import { createSessionStore, handleCreateSession } from "./http/sessions";
import { listHistory } from "./http/history";
import { managerSummary } from "./http/manager";
import { attachSessionSocket, getScorecard } from "./ws/session-socket";
import type { CreateSessionRequest } from "@nohl-dojo/shared";

loadDotenv({ path: resolve(process.cwd(), "../../.env") });
loadDotenv({ path: resolve(process.cwd(), ".env") });

const env = loadEnv();
const gate = new DemoGate({ maxSessionsPerDay: env.maxSessionsPerDay });
const store = createSessionStore();

function isAllowedOrigin(origin: string | undefined): origin is string {
  if (!origin) return false;
  if (origin === env.webOrigin) return true;
  // Allow this project's Vercel production + preview hosts
  try {
    const host = new URL(origin).hostname;
    return (
      host === "nohl-sales-practice.vercel.app" ||
      (host.startsWith("nohl-sales-practice-") && host.endsWith(".vercel.app"))
    );
  } catch {
    return false;
  }
}

function cors(req: import("node:http").IncomingMessage, res: import("node:http").ServerResponse) {
  const origin = req.headers.origin;
  if (isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else {
    res.setHeader("Access-Control-Allow-Origin", env.webOrigin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

async function readJson<T>(req: import("node:http").IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as T;
}

const server = createServer(async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);

  try {
    if (req.method === "POST" && url.pathname === "/sessions") {
      const body = await readJson<CreateSessionRequest>(req);
      const ip =
        (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ||
        req.socket.remoteAddress ||
        "0.0.0.0";
      const result = handleCreateSession({
        body,
        ip,
        gate,
        store,
        maxCallSeconds: env.maxCallSeconds,
      });
      res.writeHead(result.status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(result.body));
      return;
    }

    if (req.method === "GET" && url.pathname.startsWith("/sessions/")) {
      const parts = url.pathname.split("/");
      const sessionId = parts[2];
      if (parts[3] === "scorecard" && sessionId) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(getScorecard(sessionId)));
        return;
      }
      const entry = sessionId ? store.get(sessionId) : undefined;
      if (!entry) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "not_found" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          sessionId,
          status: entry.session.getStatus(),
          turns: entry.session.getTurns(),
          scenario: entry.scenario,
        }),
      );
      return;
    }

    if (req.method === "GET" && url.pathname === "/history") {
      const demoClientId = url.searchParams.get("demoClientId") ?? "";
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(listHistory(store, demoClientId)));
      return;
    }

    if (req.method === "GET" && url.pathname === "/manager/summary") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(managerSummary(store)));
      return;
    }

    if (req.method === "GET" && url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          ok: true,
          providerMode: env.mockProviders ? "mock" : "live",
          hasOpenAi: Boolean(process.env.OPENAI_API_KEY),
          hasDeepgram: Boolean(process.env.DEEPGRAM_API_KEY),
        }),
      );
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "not_found" }));
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : "error" }));
  }
});

const wss = new WebSocketServer({ server, path: undefined });
wss.on("connection", (socket, req) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const match = url.pathname.match(/^\/ws\/sessions\/([^/]+)$/);
  if (!match) {
    socket.close();
    return;
  }
  attachSessionSocket({ socket, sessionId: match[1]!, store });
});

server.listen(env.port, () => {
  console.log(
    `Nohl Dojo realtime listening on :${env.port} (providers=${env.mockProviders ? "mock" : "live"})`,
  );
});
