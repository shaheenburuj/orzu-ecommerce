# ORZU Phase 1 — Execution Plan

## Objective
Transform the mock-data facade into a real, working e-commerce application with database persistence.

## Dependencies
```
Seed Script ──► Wire Products Catalog ──► Wire PDP ──► Wire Cart ──► Wire Checkout
       │                                                              │
       └──────► Wire Auth ────────────────────────────────────────────┘
       │
       └──────► Wire Admin Pages
       
Hero Carousel (independent UI work)
Placeholder Images (independent)
```

## Wave 1 — Foundations (parallel)
- **Task A**: Create seed script (scripts/seed.ts) + run it
- **Task B**: Wire auth (LoginClient + RegisterClient → real NextAuth + server actions)
- **Task C**: Generate placeholder product images

## Wave 2 — Storefront Wiring (sequential dependency chain)
- **Task D**: Wire product catalog page (app/products/page.tsx) — replace MOCK_PRODUCTS with service
- **Task E**: Wire product detail page (app/products/[slug]/page.tsx) — real data from DB
- **Task F**: Wire cart (replace localStorage with server actions + cartRepository)
- **Task G**: Wire checkout (replace setTimeout with real order creation via checkout-service)

## Wave 3 — Admin Wiring (parallel after Wave 1)
- **Task H**: Wire admin dashboard (real KPI queries)
- **Task I**: Wire admin products (real CRUD via server actions)
- **Task J**: Wire admin orders/customers/returns/couriers
- **Task K**: Create admin categories + newsletter pages

## Wave 4 — Polish (parallel)
- **Task L**: Build HeroCarousel component
- **Task M**: Add footer pages (About, Shipping, Returns, FAQ)
- **Task N**: Remove stale .gitkeep files
