export function DemoBanner() {
  return (
    <div
      style={{
        background: "var(--color-surface)",
        borderBottom: "1px solid var(--border-subtle)",
        padding: "10px 24px",
        color: "var(--color-secondary)",
        fontSize: 14,
      }}
    >
      Open demo · rate-limited
    </div>
  );
}
