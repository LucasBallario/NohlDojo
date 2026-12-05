"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchHistory } from "@/lib/api";
import { getDemoClientId } from "@/lib/demo-client-id";

type Row = {
  sessionId: string;
  status: string;
  createdAt: number;
  turnCount: number;
};

export default function HistoryPage() {
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    void fetchHistory(getDemoClientId()).then(setRows);
  }, []);

  return (
    <section>
      <h1 style={{ fontSize: 36, letterSpacing: "-0.04em" }}>History</h1>
      {rows.length === 0 && <p style={{ color: "var(--color-secondary)" }}>No sessions yet for this demo client.</p>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {rows.map((r) => (
          <li key={r.sessionId} style={{ marginBottom: 12 }}>
            <Link href={`/scorecard/${r.sessionId}`}>
              {new Date(r.createdAt).toLocaleString()} · {r.status} · {r.turnCount} turns
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
