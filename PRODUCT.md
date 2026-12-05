# Product

## Register

product

## Users

Primary: new life-insurance sales reps practicing alone before their first live lead call — often remote, anxious about objections, working under manager pressure to ramp fast.

Secondary: agency owners / hiring managers who open History, Manager, and Evals to see whether practice is happening and whether coaching quality is improving.

Reviewer context (application showcase): Nohl engineers evaluating whether this feels like a shippable call-workspace feature, not a toy demo.

## Product Purpose

Nohl Dojo is a voice sales-call practice environment: configure a synthetic prospect, run a realtime call with a silent-to-the-prospect coach, then get a scorecard, history, manager summary, and coach evals.

It fills the gap between studying a knowledge base and burning paid leads on a first real call. Success looks like: a reviewer can complete setup → live call → scorecard in minutes and recognize dual-agent isolation, latency awareness, and eval rigor.

## Brand Personality

Cinematic, serious, conversion-focused — three words: **trustworthy, precise, calm**.

Voice: enterprise confidence without flash. The tool should feel like Nohl’s existing dark, compliance-forward OS: serious about regulated sales, human enough that a nervous new rep can breathe.

## Anti-references

- Generic AI SaaS dashboards (purple gradients, glow, pill-stat strips, identical icon cards)
- Consumer chat toys (bubble-only UIs with no call state, no coach discipline)
- Neon “AI coach” overlays that shout at the rep
- Flat admin CRUD skins that ignore the live-call moment
- Anything that would look interchangeable after removing the Nohl wordmark

## Design Principles

1. **Call workspace first** — Live practice is one composition focused on the conversation, not a dashboard of widgets.
2. **Silent coach is sacred** — Coach UI is clearly rep-only; never visually imply the prospect can hear it.
3. **Systems over theater** — Surface measurable state (live, provider mode, timer, score dimensions) over decorative AI chrome.
4. **Trust before delight** — Restraint, soft green accents, and high legibility beat novelty motion.
5. **Practice what Nohl ships** — Visual and interaction language should feel continuous with Nohl Dark (`DESIGN.md`), so the feature reads as native, not bolted on.

## Accessibility & Inclusion

Target WCAG 2.2 AA for text contrast and focus visibility on dark surfaces. Respect `prefers-reduced-motion`. Mic-permission and rate-limit failures need plain-language recovery, not cryptic errors. Transcript and coach content must remain readable without relying on color alone (labels + structure).
