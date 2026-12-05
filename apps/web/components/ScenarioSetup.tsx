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
import "@/styles/scenario-setup.css";

const PRODUCT_LABELS: Record<Product, string> = {
  term_life: "Term life",
  final_expense: "Final expense",
};

const PERSONALITY_LABELS: Record<Personality, string> = {
  skeptical: "Skeptical",
  rushed: "Rushed",
  friendly_unsure: "Friendly but unsure",
};

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy — softer pushback",
  hard: "Hard — tougher pushback",
};

function SelectChevron() {
  return (
    <span className="ps-select-chevron" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </span>
  );
}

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
      setError(e instanceof Error ? e.message : "Couldn’t start the call. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const startDisabled = !micOk || loading || objectionIds.length === 0;

  return (
    <section className="ps-hero" aria-label="Practice call setup">
      <div className="ps-top">
        <div className="ps-top-copy">
          <p className="ps-kicker">Sales practice</p>
          <h1>Practice a call</h1>
          <p className="ps-lede">Talk to an AI prospect. Set who they are and what they push back on.</p>
        </div>
        <button
          type="button"
          className="ps-cta ps-cta-top"
          disabled={startDisabled}
          onClick={onStart}
        >
          {loading ? "Starting…" : "Start practice call"}
        </button>
      </div>

      <div className="ps-fields">
        <label className="ps-field">
          What you’re selling
          <span className="ps-select-wrap">
            <select
              className="ps-select"
              value={product}
              onChange={(e) => setProduct(e.target.value as Product)}
            >
              {SCENARIO_PRESETS.products.map((p) => (
                <option key={p} value={p}>
                  {PRODUCT_LABELS[p]}
                </option>
              ))}
            </select>
            <SelectChevron />
          </span>
        </label>

        <label className="ps-field">
          How the prospect sounds
          <span className="ps-select-wrap">
            <select
              className="ps-select"
              value={personality}
              onChange={(e) => setPersonality(e.target.value as Personality)}
            >
              {SCENARIO_PRESETS.personalities.map((p) => (
                <option key={p} value={p}>
                  {PERSONALITY_LABELS[p]}
                </option>
              ))}
            </select>
            <SelectChevron />
          </span>
        </label>

        <label className="ps-field">
          How hard they push
          <span className="ps-select-wrap">
            <select
              className="ps-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            >
              {SCENARIO_PRESETS.difficulties.map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_LABELS[d]}
                </option>
              ))}
            </select>
            <SelectChevron />
          </span>
        </label>
      </div>

      <div className="ps-mid">
        <div className="ps-obj">
          <div className="ps-obj-head">
            <strong>Pushbacks to practice</strong>
            <p className="ps-help">Lines the prospect will raise. Choose at least one.</p>
          </div>
          {SCENARIO_PRESETS.objections.map((o) => (
            <label key={o.id} className="ps-check">
              <input
                type="checkbox"
                checked={objectionIds.includes(o.id)}
                onChange={(e) => {
                  setObjectionIds((prev) =>
                    e.target.checked ? [...prev, o.id] : prev.filter((id) => id !== o.id),
                  );
                }}
              />
              {o.label}
            </label>
          ))}
        </div>

        <div className="ps-side">
          <label className="ps-check">
            <input
              type="checkbox"
              checked={coachEnabled}
              onChange={(e) => setCoachEnabled(e.target.checked)}
            />
            Show coach tips (only you see them)
          </label>
          {!micOk && (
            <p className="ps-error">Allow mic access, then reload.</p>
          )}
          {error && <p className="ps-error">{error}</p>}
          <p className="ps-meta">Needs your mic · open demo</p>
        </div>
      </div>
    </section>
  );
}
