import type { CreateSessionRequest, CreateSessionResponse, Scorecard } from "@nohl-dojo/shared";

const API = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export async function createSession(body: CreateSessionRequest): Promise<CreateSessionResponse> {
  const res = await fetch(`${API}/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<CreateSessionResponse>;
}

export async function fetchScorecard(sessionId: string): Promise<Scorecard | null> {
  const res = await fetch(`${API}/sessions/${sessionId}/scorecard`);
  if (!res.ok) return null;
  return res.json() as Promise<Scorecard>;
}

export async function fetchHistory(demoClientId: string) {
  const res = await fetch(`${API}/history?demoClientId=${encodeURIComponent(demoClientId)}`);
  return res.json();
}

export async function fetchManagerSummary() {
  const res = await fetch(`${API}/manager/summary`);
  return res.json();
}

export function realtimeWsUrl(wsPath: string): string {
  const base = (process.env.NEXT_PUBLIC_REALTIME_URL ?? "ws://localhost:8080").replace(/\/$/, "");
  return `${base}${wsPath}`;
}
