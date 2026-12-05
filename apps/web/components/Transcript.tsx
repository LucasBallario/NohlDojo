"use client";

export type TranscriptLine = {
  id: string;
  speaker: "rep" | "prospect";
  text: string;
  partial?: boolean;
  seq?: number;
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
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {lines.length === 0 && (
        <p style={{ color: "var(--color-secondary)", margin: 0 }}>Transcript will appear here.</p>
      )}
      {lines.map((l) => {
        const isRep = l.speaker === "rep";
        return (
          <div
            key={l.id}
            style={{
              width: "100%",
              display: "flex",
              justifyContent: isRep ? "flex-end" : "flex-start",
              opacity: l.partial ? 0.65 : 1,
            }}
          >
            <div style={{ maxWidth: "85%" }}>
              <div
                style={{
                  fontSize: 11,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: isRep ? "var(--color-primary)" : "var(--color-secondary)",
                  marginBottom: 4,
                  textAlign: isRep ? "right" : "left",
                  fontFamily: "Inter, system-ui, sans-serif",
                }}
              >
                {isRep ? "You" : "Prospect"}
              </div>
              <div
                style={{
                  background: isRep ? "#14301f" : "#0a120e",
                  border: `1px solid ${isRep ? "var(--border-strong)" : "var(--border-subtle)"}`,
                  borderRadius: 14,
                  padding: "10px 14px",
                  lineHeight: 1.45,
                }}
              >
                {l.text}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
