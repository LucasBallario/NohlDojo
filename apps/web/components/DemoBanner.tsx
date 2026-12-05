export function DemoBanner() {
  return (
    <div
      style={{
        background: "var(--color-surface)",
        borderBottom: "1px solid var(--border-subtle)",
        padding: "6px 20px",
        color: "var(--color-secondary)",
        fontSize: 12,
        flexShrink: 0,
      }}
    >
      Open demo · rate-limited
    </div>
  );
}
