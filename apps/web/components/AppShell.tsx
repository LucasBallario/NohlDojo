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
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <DemoBanner />
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 24px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <Link
          href="/practice"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <img
            src="/nohl-lockup-horizontal-white.svg"
            alt="Nohl"
            width={132}
            height={40}
            style={{ display: "block", height: 28, width: "auto" }}
          />
          <span
            style={{
              fontWeight: 600,
              letterSpacing: "-0.04em",
              fontSize: 18,
              color: "var(--color-secondary)",
            }}
          >
            Sales Training
          </span>
        </Link>
        <nav style={{ display: "flex", gap: 18, fontFamily: "Inter, system-ui, sans-serif", fontSize: 14 }}>
          {nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main style={{ flex: 1 }}>{children}</main>
      <footer
        style={{
          padding: "14px 24px 20px",
          borderTop: "1px solid var(--border-subtle)",
          color: "color-mix(in srgb, var(--color-secondary) 70%, transparent)",
          fontSize: 12,
          fontFamily: "Inter, system-ui, sans-serif",
          lineHeight: 1.45,
        }}
      >
        Unofficial demo built for a job application. Not an official Nohl product.
      </footer>
    </div>
  );
}
