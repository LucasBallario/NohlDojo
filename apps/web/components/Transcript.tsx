"use client";

export type TranscriptLine = {
  id: string;
  speaker: "rep" | "prospect";
  text: string;
  partial?: boolean;
};

export function Transcript({ lines }: { lines: TranscriptLine[] }) {
  return (
    <div
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: 18,
        minHeight: 280,
        maxHeight: 420,
        overflow: "auto",
      }}
    >
      {lines.length === 0 && <p style={{ color: "var(--color-secondary)" }}>Transcript will appear here.</p>}
      {lines.map((l) => (
        <p key={l.id} style={{ opacity: l.partial ? 0.6 : 1, margin: "0 0 10px" }}>
          <strong style={{ color: l.speaker === "rep" ? "var(--color-primary)" : "var(--color-secondary)" }}>
            {l.speaker === "rep" ? "You" : "Prospect"}:
          </strong>{" "}
          {l.text}
        </p>
      ))}
    </div>
  );
}
