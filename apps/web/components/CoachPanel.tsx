"use client";

export function CoachPanel({
  suggestions,
  unavailable,
}: {
  suggestions: Array<{ objectionLabel: string; suggestion: string }>;
  unavailable?: string | null;
}) {
  return (
    <aside
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: "22px 24px 18px",
        minHeight: 240,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <strong>Coach</strong>
        <span
          style={{
            fontSize: 12,
            color: "var(--color-secondary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 999,
            padding: "4px 10px",
          }}
        >
          Silent to the prospect
        </span>
      </div>
      {unavailable && <p style={{ color: "var(--color-error)" }}>Coach unavailable: {unavailable}</p>}
      {suggestions.length === 0 && !unavailable && (
        <p style={{ color: "var(--color-secondary)" }}>Waiting for an objection…</p>
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
        {suggestions.map((s, i) => (
          <li key={`${s.objectionLabel}-${i}`} style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
            <div style={{ fontSize: 12, color: "var(--color-secondary)" }}>{s.objectionLabel}</div>
            <div>{s.suggestion}</div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
