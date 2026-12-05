"use client";

import Link from "next/link";
import type { Scorecard } from "@nohl-dojo/shared";

export function ScorecardView({ scorecard }: { scorecard: Scorecard }) {
  return (
    <section style={{ display: "grid", gap: 18, maxWidth: 720 }}>
      <h1 style={{ margin: 0, fontSize: 36, letterSpacing: "-0.04em" }}>Scorecard</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {Object.entries(scorecard.dimensions).map(([k, v]) => (
          <div
            key={k}
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              padding: 16,
            }}
          >
            <div style={{ color: "var(--color-secondary)", fontSize: 13 }}>{k.replaceAll("_", " ")}</div>
            <div style={{ fontSize: 28 }}>{v}</div>
          </div>
        ))}
      </div>
      <div style={{ color: "var(--color-secondary)" }}>
        Talk/listen {scorecard.talkListenRatio.toFixed(2)} · Fillers {scorecard.fillerWordCount} · Duration{" "}
        {Math.round(scorecard.durationMs / 1000)}s · Avg response {Math.round(scorecard.avgResponseLatencyMs)}ms
      </div>
      <div>
        <h2 style={{ fontSize: 20 }}>Key moments</h2>
        {scorecard.keyMoments.map((m) => (
          <div key={m.turnId} style={{ marginBottom: 12 }}>
            <strong>{m.summary}</strong>
            <p style={{ margin: "4px 0", color: "var(--color-secondary)" }}>{m.betterResponse}</p>
          </div>
        ))}
      </div>
      <div>
        <h2 style={{ fontSize: 20 }}>Next actions</h2>
        <ul>
          {scorecard.nextActions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
      <Link
        href="/practice"
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--color-primary)",
          color: "var(--color-neutral)",
          borderRadius: "var(--radius-md)",
          height: 52,
          padding: "0 20px",
          fontWeight: 600,
          width: "fit-content",
        }}
      >
        Practice again
      </Link>
    </section>
  );
}
