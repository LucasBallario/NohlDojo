import { randomUUID } from "node:crypto";
import { buildScenarioConfig, type CreateSessionRequest } from "@nohl-dojo/shared";
import type { DemoGate } from "../demo-gate";
import { CallSession } from "../session/call-session";

export type SessionStore = Map<
  string,
  {
    session: CallSession;
    demoClientId: string;
    scenario: ReturnType<typeof buildScenarioConfig>;
    coachEnabled: boolean;
    createdAt: number;
  }
>;

export function createSessionStore(): SessionStore {
  return new Map();
}

export function handleCreateSession(input: {
  body: CreateSessionRequest;
  ip: string;
  gate: DemoGate;
  store: SessionStore;
  maxCallSeconds: number;
  day?: string;
}): { status: number; body: unknown } {
  const day = input.day ?? new Date().toISOString().slice(0, 10);
  const check = input.gate.check({
    ip: input.ip,
    demoClientId: input.body.demoClientId,
    day,
  });
  if (!check.ok) {
    return { status: 429, body: { error: check.reason } };
  }

  const scenario = buildScenarioConfig({
    ...input.body.scenario,
    objectionIds: input.body.scenario.objectionIds,
    coachEnabled: input.body.scenario.coachEnabled,
  });
  const sessionId = randomUUID();
  const traceId = randomUUID();
  const session = new CallSession({
    sessionId,
    traceId,
    maxDurationMs: input.maxCallSeconds * 1000,
  });
  session.start();
  input.store.set(sessionId, {
    session,
    demoClientId: input.body.demoClientId,
    scenario,
    coachEnabled: scenario.coachEnabled,
    createdAt: Date.now(),
  });
  input.gate.recordSessionStart({
    ip: input.ip,
    demoClientId: input.body.demoClientId,
    day,
  });

  return {
    status: 201,
    body: {
      sessionId,
      traceId,
      wsPath: `/ws/sessions/${sessionId}`,
    },
  };
}
