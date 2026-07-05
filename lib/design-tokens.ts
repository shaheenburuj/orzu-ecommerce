/**
 * Design tokens — generated from docs/design-brief.md.
 *
 * To change the look: edit docs/design-brief.md, then update this file
 * and re-run the build. `as const` preserves literal types so accidental
 * typos in downstream code surface at compile time.
 */
export const tokens = {
  // ── Identity (verbatim from brief sections 1–3) ──────────────────────
  archetype: 'e-commerce',
  tone:      'warm + opulent',
  density:   'comfortable',
  theme:     'light-default-with-toggle',

  // ── Palette (Tailwind color family names from brief §4) ──────────────
  colors: {
    accent:  'rose',
    neutral: 'stone',
    success: 'emerald',
    warning: 'amber',
    danger:  'rose',
    info:    'sky',
  },

  // ── Typography (brief §5) ────────────────────────────────────────────
  fonts: {
    sans:    'Inter, system-ui, -apple-system, sans-serif',
    display: '"Playfair Display", Georgia, serif',
    mono:    '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  fontSize: {
    base:       16,
    scaleRatio: 1.25,
  },
  fontWeight: {
    headline: 700,
  },

  // ── Spacing & radius (brief §6) ──────────────────────────────────────
  spacing: {
    cardPadding:    'p-6',
    verticalRhythm: 'space-y-6',
  },
  radius: {
    card:   'rounded-xl',
    button: 'rounded-lg',
  },

  // ── Motion (brief §7) ────────────────────────────────────────────────
  motion: {
    duration: '200ms',
    easing:   'ease-out',
  },
} as const;

export type Tokens = typeof tokens;
