export function DemoBanner() {
  return (
    <div
      style={{
        background: "var(--color-surface)",
        borderBottom: "1px solid var(--border-subtle)",
        padding: "8px 24px",
        color: "var(--color-secondary)",
        fontSize: 13,
        flexShrink: 0,
      }}
    >
      Open demo · rate-limited
    </div>
  );
}
