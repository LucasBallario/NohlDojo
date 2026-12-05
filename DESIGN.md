---
version: alpha
name: Nohl Dark
description: A cinematic, trust-first dark system for insurance and compliance automation.
colors:
  primary: "#ffffff"
  secondary: "#c9dcc7"
  tertiary: "#005f21"
  neutral: "#080a08"
  surface: "#0c1611"
  on-surface: "#f2f6f0"
  error: "#b34a4a"
  border-subtle: "#ffffff1f"
  border-strong: "#ffffff47"
  muted: "#e3e9df"
typography:
  headline-display:
    fontFamily: Manrope
    fontSize: 86px
    fontWeight: 500
    lineHeight: 91.16px
    letterSpacing: -5.59px
  headline-lg:
    fontFamily: Manrope
    fontSize: 61px
    fontWeight: 500
    lineHeight: 64.66px
    letterSpacing: -3.965px
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: 500
    lineHeight: 28.8px
    letterSpacing: -0.84px
  headline-sm:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 500
    lineHeight: 22px
  body-lg:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: 400
    lineHeight: 30px
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: 400
    lineHeight: 27.2px
  body-sm:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  label-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.2
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.2
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.2
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.2
rounded:
  none: 0px
  sm: 8px
  md: 12px
  lg: 20px
  xl: 28px
  full: 9999px
spacing:
  xs: 2px
  sm: 10px
  md: 18px
  lg: 26px
  xl: 128px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: "13px 24px"
    height: "62px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    padding: "13px 24px"
    height: "62px"
  button-tertiary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "22px 24px 18px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
  chip:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.secondary}"
    rounded: "{rounded.full}"
    padding: "6px 10px"
---

# Nohl Dark

## Overview
Nohl feels cinematic, serious, and conversion-focused, with a strong enterprise trust signal wrapped in a modern, human story. The page uses a dark, immersive backdrop with soft green accents to support a workflow that is clearly about regulated sales and compliance-heavy automation. The mood is spacious at the hero level but dense in the product demo card, creating a balance between emotional storytelling and operational credibility.

## Colors
- **Primary (#ffffff):** Used for the main headline, logo, and the strongest button/CTA presence. It provides crisp contrast against the dark scene and keeps the interface highly legible.
- **Secondary (#c9dcc7):** A soft sage tone used for the lower portion of the headline and other supportive text moments. It adds warmth and a calm, compliant feel without becoming decorative.
- **Tertiary (#005f21):** A deep green accent that reads as brand-specific and industry-adjacent, suitable for active states, signal text, and subtle emphasis. It feels trustworthy rather than flashy.
- **Neutral (#080a08):** The base background black-green that frames the hero image and anchors the whole system. It is intentionally near-black to support the cinematic treatment.
- **Surface (#0c1611):** The card and panel surface color, slightly lifted from the background so floating UI can separate without breaking the dark atmosphere.
- **On-surface (#f2f6f0):** The primary content color used inside surfaces for body copy and UI labels. It is slightly softened from pure white for a less harsh dark-mode reading experience.
- **Error (#b34a4a):** A muted red reserved for validation, failure, and risk states. It should stay restrained so it does not compete with the green brand language.
- **Border-subtle (#ffffff1f):** Thin dividers and panel outlines rely on this translucent white for a gentle structural edge.
- **Border-strong (#ffffff47):** Used for prominent outlines such as the primary CTA border, where stronger separation is needed.
- **Muted (#e3e9df):** A quiet pale neutral for secondary borders and low-emphasis surface details.

## Typography
Manrope is the dominant brand face and should be used for large headlines, hero statements, and all long-form marketing copy. Its rounded geometry and light visual weight help the interface feel modern and approachable even in a dark setting. Inter is reserved for utility text, navigation, and compact interface labels where clarity and familiarity matter most.

Headlines are dramatic and tightly tracked, especially at display sizes. The largest heading uses a very large scale with negative letter-spacing to create a compact, editorial block. Smaller headings maintain the same family and weight to preserve continuity across the system.

Body text stays calm and readable at 16px with generous line height. Labels and UI text are mostly set in Inter with medium to semibold weights, which keeps buttons, navigation, and small product annotations crisp. No obvious uppercase convention dominates the screenshot; instead, hierarchy is driven by size, spacing, and weight.

## Layout & Spacing
The page is organized as a wide hero composition with content anchored left and a product card floating right over the image. The overall structure feels fluid and full-bleed rather than boxed, using a large visual canvas instead of a narrow centered container. Interior spacing is generous, with large breathing room around the main headline and CTA, but the demo card compresses information into a tight, high-density panel.

Use the spacing scale as a rhythm system: 2px for micro adjustments, 10px and 18px for internal UI gaps, 26px for section-level separation, and 128px for major hero-scale breathing room. Cards and panels should favor asymmetric padding like 22px 24px 18px to feel tailored rather than mechanically centered. Sections should generally feel open, with content stacked in clear vertical groups and wide gutters between hero text and supporting modules.

## Elevation & Depth
Depth is created mostly through tonal layering rather than dramatic shadows. The background image, dark overlays, and slightly lighter surface panels do most of the work, while shadows stay soft and atmospheric. The card treatment uses subtle borders plus a deep shadow to read as a floating object without becoming glossy or skeuomorphic.

This is effectively a low-chroma dark system: borders, inset highlights, and value contrast matter more than blur-heavy elevation. Flat elements should still have one clear differentiator, such as a translucent border or a slight tonal step, so the hierarchy remains visible against the photograph.

## Shapes
The shape language is calm and moderately rounded. Interactive buttons use a 12px radius, while larger cards move to 20px to feel friendly and premium without becoming pill-shaped. The overall feel is soft architectural precision rather than playful curves.

Avoid sharp 4px system corners for primary UI; the brand relies on a more relaxed silhouette. Full rounding should be reserved for chips or tiny tags where compactness benefits from a pill form.

## Components
Buttons should feel restrained and confident. The primary button uses the `button-primary` treatment: a white fill, dark text, 12px radius, and substantial height for easy clicking. Secondary buttons should keep the same size and radius but reduce visual weight through transparency or a subtler border. Tertiary/link actions should stay minimal, text-only, and unobtrusive.

Buttons in this system are medium-large and padded for premium emphasis. Prefer 13px 24px padding and a 62px minimum height for major CTAs. Hover and focus states should preserve the dark-on-light simplicity; state changes should be subtle and not introduce bright gradients or heavy glows.

Cards should use the `card` token: dark green surface, thin translucent border, and a soft outer shadow. Content inside cards should remain legible with slightly softened off-white text and deliberate internal spacing. Cards can host product previews, testimonials, or live status modules, but they should always feel like inset control surfaces rather than white marketing blocks.

Inputs should follow the same tonal logic as cards, with a dark surface, soft border, and comfortable padding. Focus states should be visible through border brightening or a subtle shadow, not through loud accent fills. Keep field text high-contrast and labels compact.

Chips and small tags should be pill-shaped, quiet, and informational. Use muted text on dark or neutral surfaces for status markers, consent labels, or metadata. Navigation links should remain simple and understated, with Inter typography and low visual noise.

## Do's and Don'ts
- Do keep the hero cinematic and spacious, with typography as the primary visual anchor.
- Do use Manrope for expressive marketing copy and Inter for utility and navigation.
- Do preserve the dark-green tonal palette; let contrast come from value, not saturated color.
- Do use soft borders and restrained shadows to separate surfaces.
- Don't introduce bright blues, gradients, or neon accents that break the compliance-forward tone.
- Don't over-round cards or buttons into pills; the system should stay premium and controlled.
- Don't crowd the hero with too many CTAs or dense UI elements.
- Don't use pure black backgrounds or pure white body copy everywhere; the softer tokens are part of the brand feel.