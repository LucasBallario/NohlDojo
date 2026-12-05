import type { SessionStore } from "./sessions";

export function listHistory(store: SessionStore, demoClientId: string) {
  return [...store.entries()]
    .filter(([, v]) => v.demoClientId === demoClientId)
    .map(([id, v]) => ({
      sessionId: id,
      status: v.session.getStatus(),
      scenario: v.scenario,
      createdAt: v.createdAt,
      turnCount: v.session.getTurns().length,
    }))
    .sort((a, b) => b.createdAt - a.createdAt);
}
