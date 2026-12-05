import Link from "next/link";
import { DemoBanner } from "./DemoBanner";

const nav = [
  { href: "/practice", label: "Practice" },
  { href: "/history", label: "History" },
  { href: "/manager", label: "Manager" },
  { href: "/evals", label: "Evals" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <DemoBanner />
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "12px 24px",
          borderBottom: "1px solid var(--border-subtle)",
          flexShrink: 0,
        }}
      >
        <Link
          href="/practice"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <img
            src="/nohl-lockup-horizontal-white.svg"
            alt="Nohl"
            width={132}
            height={40}
            style={{ display: "block", height: 22, width: "auto" }}
          />
          <span
            style={{
              fontWeight: 600,
              letterSpacing: "-0.04em",
              fontSize: 15,
              color: "var(--color-secondary)",
            }}
          >
            Sales Training
          </span>
        </Link>
        <nav style={{ display: "flex", gap: 14, fontFamily: "Inter, system-ui, sans-serif", fontSize: 13 }}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main style={{ flex: 1, minHeight: 0, overflow: "auto" }}>{children}</main>
      <footer
        style={{
          padding: "8px 20px 10px",
          borderTop: "1px solid var(--border-subtle)",
          color: "color-mix(in srgb, var(--color-secondary) 70%, transparent)",
          fontSize: 11,
          fontFamily: "Inter, system-ui, sans-serif",
          lineHeight: 1.4,
          flexShrink: 0,
        }}
      >
        Unofficial demo built for a job application. Not an official Nohl product.
      </footer>
    </div>
  );
}
