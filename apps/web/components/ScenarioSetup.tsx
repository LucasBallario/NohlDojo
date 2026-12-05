"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  SCENARIO_PRESETS,
  type Difficulty,
  type Personality,
  type Product,
} from "@nohl-dojo/shared";
import { createSession } from "@/lib/api";
import { getDemoClientId } from "@/lib/demo-client-id";

const fieldStyle: React.CSSProperties = {
  background: "var(--color-surface)",
  border: "1px solid var(--border-subtle)",
  borderRadius: "var(--radius-md)",
  color: "var(--color-on-surface)",
  padding: "14px 16px",
  width: "100%",
};

export function ScenarioSetup() {
  const router = useRouter();
  const [product, setProduct] = useState<Product>("term_life");
  const [personality, setPersonality] = useState<Personality>("friendly_unsure");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [objectionIds, setObjectionIds] = useState<string[]>(["no_money", "talk_to_spouse"]);
  const [coachEnabled, setCoachEnabled] = useState(true);
  const [micOk, setMicOk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    navigator.mediaDevices
      ?.getUserMedia({ audio: true })
      .then((stream) => {
        stream.getTracks().forEach((t) => t.stop());
        setMicOk(true);
      })
      .catch(() => setMicOk(false));
  }, []);

  async function onStart() {
    setLoading(true);
    setError(null);
    try {
      const res = await createSession({
        demoClientId: getDemoClientId(),
        scenario: {
          product,
          personality,
          difficulty,
          objectionIds,
          coachEnabled,
        },
      });
      router.push(`/call/${res.sessionId}?ws=${encodeURIComponent(res.wsPath)}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to start");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section style={{ display: "grid", gap: 18, maxWidth: 560 }}>
      <div>
        <h1 style={{ fontSize: 42, margin: "0 0 8px", letterSpacing: "-0.05em", fontWeight: 500 }}>
          Practice call
        </h1>
        <p style={{ color: "var(--color-secondary)", margin: 0 }}>
          Configure a prospect in seconds. Coach stays silent to the prospect.
        </p>
      </div>

      <label>
        Product
        <select style={fieldStyle} value={product} onChange={(e) => setProduct(e.target.value as Product)}>
          {SCENARIO_PRESETS.products.map((p) => (
            <option key={p} value={p}>
              {p.replace("_", " ")}
            </option>
          ))}
        </select>
      </label>

      <label>
        Personality
        <select
          style={fieldStyle}
          value={personality}
          onChange={(e) => setPersonality(e.target.value as Personality)}
        >
          {SCENARIO_PRESETS.personalities.map((p) => (
            <option key={p} value={p}>
              {p.replace("_", " ")}
            </option>
          ))}
        </select>
      </label>

      <label>
        Difficulty
        <select
          style={fieldStyle}
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty)}
        >
          {SCENARIO_PRESETS.difficulties.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>

      <fieldset style={{ border: "1px solid var(--border-subtle)", borderRadius: 12, padding: 16 }}>
        <legend>Objections</legend>
        {SCENARIO_PRESETS.objections.map((o) => (
          <label key={o.id} style={{ display: "block", marginBottom: 8 }}>
            <input
              type="checkbox"
              checked={objectionIds.includes(o.id)}
              onChange={(e) => {
                setObjectionIds((prev) =>
                  e.target.checked ? [...prev, o.id] : prev.filter((id) => id !== o.id),
                );
              }}
            />{" "}
            {o.label}
          </label>
        ))}
      </fieldset>

      <label>
        <input
          type="checkbox"
          checked={coachEnabled}
          onChange={(e) => setCoachEnabled(e.target.checked)}
        />{" "}
        Live coach on
      </label>

      {!micOk && (
        <p style={{ color: "var(--color-error)" }}>
          Microphone permission is required. Allow mic access, then reload.
        </p>
      )}
      {error && <p style={{ color: "var(--color-error)" }}>{error}</p>}

      <button
        disabled={!micOk || loading || objectionIds.length === 0}
        onClick={onStart}
        style={{
          background: "var(--color-primary)",
          color: "var(--color-neutral)",
          border: 0,
          borderRadius: "var(--radius-md)",
          height: 62,
          padding: "13px 24px",
          fontWeight: 600,
          opacity: !micOk || loading ? 0.5 : 1,
        }}
      >
        {loading ? "Starting…" : "Start practice call"}
      </button>
    </section>
  );
}
