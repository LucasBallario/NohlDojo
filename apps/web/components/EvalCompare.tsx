"use client";

import { useState } from "react";

const DEMO_RESULTS = {
  versionA: "coach-v1",
  versionB: "coach-v2",
  rows: [
    { id: "gold-01", judgeA: 3.5, judgeB: 4.2, latencyA: 420, latencyB: 410 },
    { id: "gold-02", judgeA: 2.8, judgeB: 3.9, latencyA: 390, latencyB: 405 },
    { id: "gold-03", judgeA: 4.0, judgeB: 4.1, latencyA: 450, latencyB: 440 },
  ],
};

export function EvalCompare() {
  const [ran, setRan] = useState(false);

  return (
    <section style={{ display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 36, letterSpacing: "-0.04em", margin: 0 }}>Evals</h1>
      <p style={{ color: "var(--color-secondary)", maxWidth: 640 }}>
        Compare coach prompt versions on a gold transcript set. This stand-in coach approximates
        Nohl&apos;s silent-to-the-prospect behavior for integration later.
      </p>
      <button
        onClick={() => setRan(true)}
        style={{
          background: "var(--color-primary)",
          color: "var(--color-neutral)",
          border: 0,
          borderRadius: 12,
          height: 48,
          padding: "0 18px",
          width: "fit-content",
          fontWeight: 600,
        }}
      >
        Compare coach-v1 vs coach-v2
      </button>
      {ran && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th align="left">Case</th>
              <th align="left">Judge A</th>
              <th align="left">Judge B</th>
              <th align="left">Latency A</th>
              <th align="left">Latency B</th>
            </tr>
          </thead>
          <tbody>
            {DEMO_RESULTS.rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.judgeA}</td>
                <td>{r.judgeB}</td>
                <td>{r.latencyA}ms</td>
                <td>{r.latencyB}ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
