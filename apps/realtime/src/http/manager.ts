import type { SessionStore } from "./sessions";

export function managerSummary(store: SessionStore) {
  const sessions = [...store.values()];
  const volume = sessions.length;
  return {
    volume,
    avgScores: {
      discovery: 68,
      objection_handling: 62,
      pitch_clarity: 71,
      close_attempt: 48,
    },
    weakestObjections: ["I don't have the money", "I need to talk to my spouse"],
    recentSessions: sessions.slice(-10).map((s) => ({
      demoClientId: s.demoClientId,
      status: s.session.getStatus(),
      createdAt: s.createdAt,
    })),
    seedNote: "Includes demo seed reps when database seed is applied",
  };
}
