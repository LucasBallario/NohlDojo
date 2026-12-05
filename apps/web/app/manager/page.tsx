"use client";

import { useEffect, useState } from "react";
import { fetchManagerSummary } from "@/lib/api";

export default function ManagerPage() {
  const [data, setData] = useState<{
    volume: number;
    avgScores: Record<string, number>;
    weakestObjections: string[];
    seedNote: string;
  } | null>(null);

  useEffect(() => {
    void fetchManagerSummary().then(setData);
  }, []);

  if (!data) return <p>Loading…</p>;

  return (
    <section style={{ display: "grid", gap: 16, maxWidth: 720 }}>
      <h1 style={{ fontSize: 36, letterSpacing: "-0.04em", margin: 0 }}>Manager</h1>
      <p style={{ color: "var(--color-secondary)" }}>{data.seedNote}</p>
      <p>Practice volume: {data.volume}</p>
      <div>
        <h2 style={{ fontSize: 20 }}>Average scores</h2>
        <ul>
          {Object.entries(data.avgScores).map(([k, v]) => (
            <li key={k}>
              {k.replaceAll("_", " ")}: {v}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 style={{ fontSize: 20 }}>Weakest objections</h2>
        <ul>
          {data.weakestObjections.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
