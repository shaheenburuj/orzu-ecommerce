# ORZU - Ladies Bags E-Commerce — Design Brief

> Source of truth for design decisions. Every UI choice in this app
> must trace back to a line in this brief. Updating the brief means
> updating the app.

## 1. Archetype
**e-commerce**
Justification: This is a direct-to-consumer retail platform for a premium fashion brand — product discovery, shopping cart, and checkout are the core flows, and the UI must prioritize visual merchandising and conversion.

## 2. Audience & Tone
- Primary users:   Fashion-conscious women aged 18–55 browsing for premium handbags and accessories on mobile and desktop; admin team managing the store backend.
- Tone:            **warm + opulent** — elegant, confident, inviting. Copy and UI communicate quality and trust, not urgency or discount-bin feel.
- Density:         **comfortable** — generous whitespace, large product imagery, breathing room between elements. Luxury retail demands air, not cramming.

## 3. Theme
- Mode:            **light-default-with-toggle** — light mode default with a dark mode toggle available
- Justification:   E-commerce fashion sites overwhelmingly use light backgrounds to let product photography shine. Dark mode is an optional accessibility preference, not the primary experience. Rose family accent pops best on warm light surfaces.

## 4. Palette
Use **Tailwind v3 color names**.
- Accent:          **rose** — conveys warmth, femininity, and premium feel without being juvenile. Rose-500 for primary actions, rose-600 hover.
- Neutral family:  **stone** — warmer than gray or slate, complements rose accent and feels natural/organic for a fashion brand.
- Semantic:
  - Success:       emerald
  - Warning:       amber
  - Danger:        rose (same as accent — danger buttons use rose-600 bg with white text)
  - Info:          sky

## 5. Typography
- Body sans:       **Inter** — clean, highly readable at all sizes, excellent letter-spacing for e-commerce product info.
- Display serif:   **Playfair Display** — used ONLY for hero headings, collection titles, and brand taglines. Adds editorial elegance and premium association.
- Mono:            **JetBrains Mono** — used only in admin (order IDs, SKUs) and code contexts.
- Base size:       **16px** — comfortable readability for product descriptions and long-form brand content.
- Headline weight: **700** (bold) for display serif; **600** (semibold) for Inter headings.
- Tracking:        tight on display headings (tracking-tight), normal on body (tracking-normal), wide on uppercase labels (tracking-widest).

## 6. Spacing & Radius
- Card padding:    **p-6** — generous padding for premium feel on product cards
- Vertical rhythm: **space-y-6** — consistent breathing room between sections
- Card radius:     **rounded-xl** — soft but not pill-like; signals quality
- Button radius:   **rounded-lg** — approachable but not cartoonish

## 7. Motion
- Default duration: **200ms** — fast enough to feel responsive, slow enough to see the transition
- Easing:           **ease-out** — natural deceleration feels premium
- Library:          **css-transitions-only** — Tailwind's built-in transitions; no framer-motion dependency needed. Keeps bundle small and avoids React 19 compatibility risks.
- Reduced motion:   honored (prefers-reduced-motion) — all animations become instant.

## 8. Component Voice
- Primary button:   **solid filled** — rose-600 bg, white text, rose-700 hover. One style everywhere.
- Secondary:        **outline** — 1px stone-300 border, stone-700 text, rose-50 hover bg.
- Inputs:           **soft border** — stone-200 border, focus:ring-2 ring-rose-500/40. Clean and unobtrusive.
- Cards:            **flat with border** — bg-white, border stone-200, no shadow. Keeps product images as the focal point.
- Empty states:     icon-in-circle (stone-200 circle, stone-500 icon) + headline in stone-800 + one-line description in stone-500 + primary CTA — match this shape everywhere.
- Loading:          skeleton shimmer (animate-pulse bg-stone-200 rounded) for content, spinner (lucide Loader2 animate-spin) ONLY for action buttons.
- Toasts:           **top-right slide-in** — slide down from top-right corner, auto-dismiss after 4s. Stackable.
- Modal style:      **center scale-95→100** with backdrop-blur-sm overlay. Mobile: same center modal, full-width with margin.
- Focus ring:       2px ring of rose-500 at 40% opacity, offset 2px. Visible on EVERY interactive element.

## 9. Surface & Elevation Stack
- Base (page bg):       **bg-stone-50** — warm off-white, easier on eyes than pure white for long shopping sessions
- Sunken (nested):      **bg-stone-100** — for filter panels and secondary backgrounds
- Raised (cards):       **bg-white shadow-sm border-stone-200** — product cards, admin table rows, info panels
- Floating (modals):    **bg-white shadow-2xl ring-1 ring-stone-200** — dialogs, dropdowns, mobile menus

## 10. Hero / Signature Moment
- Surface name:    **Homepage Hero**
- Visual hook:     **Full-bleed hero slider** — large-format product imagery at 100vw with subtle gradient overlays (rose-900/40 → transparent), bold Playfair Display headline overlays, and a CTA button. Auto-rotates with smooth crossfade. Below: a trending-products grid with hover-reveal pricing animation.
- Why it matters:  This is the user's FIRST impression of the brand. A stunning hero communicates "you're in a premium store" before a single click. This is the screenshot the brand shares on Instagram.

## 11. Signature Interaction
- Pattern:         **Hover-reveal product card** — product card shows the bag image at rest; on hover, the image subtly scales (scale-105) with a 200ms ease-out transition, and a secondary detail row slides up from below (price + quick-add button). On mobile, this is a tap-to-reveal instead.
- Trigger:         Hover (desktop) / tap (mobile)
- Reward:          The user feels the product is responsive and alive — like picking it up in a physical store.

## 12. Gradient & Color Strategy
- Use gradient on:  **Hero overlay mesh only** — a subtle radial gradient at the hero edges (from rose-950/20 to transparent) to keep text readable over varying product images.
- Gradient stops:   rose-900 → transparent at edges, using CSS linear-gradient or radial-gradient. Never on buttons, cards, or UI elements.
- Plain surfaces:   nav, sidebars, cards, tables, modals — NO gradients. Ever.
- Accent usage %:   ~5% of pixels. Rose appears on primary buttons, active nav items, badges (Sale), focus rings, and links. The eye should land on these actions, not noise.

## 13. Iconography & Imagery
- Icon library:     **lucide-react** (mandatory — already in dependency list).
- Icon weight:      stroke-width matches text — size-4 (16px) with stroke 1.5 for body, size-5 (20px) with stroke 2 for buttons and nav.
- Empty-state icon: **ShoppingBag** for catalog empty, **Heart** for wishlist empty, **ShoppingCart** for cart empty, **Package** for no orders.
- Imagery:          **Photography** — product imagery is the hero. No abstract illustrations. Admin uses simple gradient SVG shapes for chart backgrounds only.

## 14. Inspirational Anchors
- **Charles & Keith's product grid** — clean, airy, white-background cards with alternate-image-on-hover, crisp pricing, and badge hierarchy. Steal: the card layout and hover interaction.
- **Farfetch's PDP** — sticky left image gallery with thumbnails, right-panel info with selectors, "complete the look" cross-sell. Steal: the layout and information density.
- **Linear's admin dashboard** — clean KPI cards with sparklines, dense-but-readable tables, sidebar nav with clear icons. Steal: the admin's data presentation and visual hierarchy.

## 15. Anti-Patterns
- **No bootstrap-style flat grey buttons (#007bff, #f0f0f0)** — every button has purpose and accent color.
- **No rainbow gradients across the page** — gradient is hero-overlay ONLY.
- **No drop-shadow that screams 2014 (shadow-2xl on small cards)** — cards are flat with borders, not floating.
- **No emoji as UI affordance (✅ button labels)** — use Lucide icons or text; never emoji in functional UI.
- **No centered-everything layouts** — use real information hierarchy: left-aligned content on desktop, proper product-focused asymmetry.
- **No "add to cart" button that disappears on scroll** — sticky add-to-cart bar on mobile PDP.

## 16. Architecture & Code Organization

### Style — pick one
**layered** — 5–10 feature areas (catalog, cart, checkout, auth, admin sections) with clear UI vs data separation.

Justification: The app has a distinct public storefront and private admin dashboard, each with 3–5 sub-features. Full feature-slicing would be overengineered for this scope; layered keeps code navigable without introducing cross-feature import complexity. The storefront and admin share UI primitives but have separate business logic.

### Patterns to apply
- [x] Repository pattern — one repo per entity, wraps Drizzle queries
- [x] Service layer — business logic in services/, NOT in route handlers or server actions
- [x] Custom hooks for UI logic — components call hooks, hooks call services/repos
- [ ] Container/presentational split — used selectively for complex views (PDP, Dashboard)
- [x] Zod schemas at every boundary — validate inputs (forms, API), parse DB responses
- [x] Server Components for data fetching — route-level components fetch data, client child components handle interactivity

### Folder map (Next.js App Router)
```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx          # Root layout (Inter font, providers, header/footer)
│   ├── page.tsx            # Homepage
│   ├── products/           # Catalog, search, PDP
│   ├── cart/               # Shopping cart
│   ├── checkout/           # Multi-step checkout
│   ├── deals/              # Deals & offers
│   ├── account/            # User account pages
│   ├── auth/               # Login / register
│   └── admin/              # Admin dashboard (gated by middleware)
├── components/
│   ├── ui/                 # Design-system primitives (Button, Input, Card, Modal, Toast, etc.)
│   ├── storefront/         # Customer-facing components (ProductCard, HeroSlider, FilterPanel, etc.)
│   └── admin/              # Admin components (KPICard, DataTable, AnalyticsChart, etc.)
├── hooks/                  # Custom React hooks (useCart, useWishlist, useAuth, useDebounce)
├── services/               # Business logic (order-service, product-service, auth-service, etc.)
├── lib/
│   ├── db.ts               # Drizzle client setup
│   ├── schema.ts           # All table definitions
│   ├── repositories/       # Repository classes (ProductRepo, OrderRepo, etc.)
│   ├── actions/            # Server Actions (addToCart, checkout, etc.)
│   ├── auth.ts             # NextAuth configuration
│   ├── validations.ts      # Zod schemas for all forms/API inputs
│   ├── utils.ts            # Formatting, helpers, constants
│   └── design-tokens.ts    # Shared design constants (colors, spacing if needed beyond Tailwind)
├── middleware.ts           # Auth + admin route protection
└── types/                  # Shared TypeScript types & interfaces
```

### Boundaries (hard rules — Verify will grep for violations)
- `components/` MUST NOT import from `lib/db.ts` or `services/` directly. Go through hooks or server components.
- `lib/` MUST NOT import from `components/` or `app/`.
- Server Components in `app/` may import directly from `services/` and `lib/repositories/` — this is the approved data-fetching pattern.
- Client Components may import from `services/` ONLY via hooks, never directly.
- `app/admin/` pages must check `auth()` role before rendering admin content.
- All form inputs must be validated with Zod schemas before processing.
