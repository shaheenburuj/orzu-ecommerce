# Product Review — ORZU Ladies Bags E-Commerce

**Reviewed:** 2026-06-27T15:30:00Z  
**Reviewer:** Product Owner (360° review)  
**Completion Score:** 35% · Release-ready: **NO**

---

## Verdict

ORZU has an impressively thorough **architecture** — the entire layered stack (schema → repositories → services → server actions → UI components) is designed and implemented at the code level. However, the app is a **facade**: every page uses mock/hardcoded data instead of real database queries. The storefront catalog is filtered from a hardcoded array of 12 products. The admin dashboard shows mock KPI values and "Chart coming soon" placeholders. The cart lives in localStorage only. Checkout is a client-side simulation with a `setTimeout`. Authentication forms simulate login with a timer rather than calling NextAuth. The seed script (`scripts/seed.ts`) does not exist. The app compiles and typechecks clean, but it **does not function as a real e-commerce platform** — it is a well-structured shell with no actual data wiring. All 23 routes render but most show either mock data or placeholder content.

---

## Static Health

| Check | Result | Notes |
|-------|--------|-------|
| Typecheck | **PASS** | `tsc --noEmit` exits clean with zero errors |
| Build | **PASS** | `next build` succeeds — 23 static pages + dynamic routes compiled |
| Lint | N/A | No lint script configured in package.json |
| Tests | **FAIL** | `vitest run` fails: ESM/CJS incompatibility — `ERR_REQUIRE_ESM` on vite module. Test setup needs `--experimental-vm-modules` or config fix |

---

## Feature Completeness

| # | Feature (from PRD/TASKS) | Status | Evidence | Notes |
|---|--------------------------|--------|----------|-------|
| 1 | Homepage with Hero Slider | **PARTIAL** | `app/page.tsx` | Hero is a static section (not a carousel), no auto-rotation, no slides. Trending section shows skeleton placeholders only. Newsletter form posts to nonexistent `/api/newsletter` |
| 2 | Product Catalog — Grid/List View | **PARTIAL** | `app/products/page.tsx` → `mock-data.ts` | Grid renders from 12 hardcoded mock products. No "List" view toggle. Works as a demo but disconnected from DB |
| 3 | Product Categories (8 main) | **PARTIAL** | `mock-data.ts` MOCK_CATEGORIES | Defined in mock data. Category pages are filter params on the catalog, not dedicated landing pages. Categories not loaded from DB |
| 4 | Search & Filter | **PARTIAL** | `ProductsPageClient.tsx` | Filtering works on mock data. URL query params synced. But operates on client-side in-memory array, not server-side SQL queries |
| 5 | Product Detail Page (PDP) | **PARTIAL** | `products/[slug]/ProductDetailClient.tsx` | Rich UI with gallery/selectors/cart. Uses mock data. All images are empty strings — shows empty `ShoppingBag` icons. |
| 6 | Shopping Cart | **PARTIAL** | `cart/CartPageClient.tsx` | Full UI with quantity/edit/delete. **localStorage only** — no DB persistence, no guest→user merge |
| 7 | Multi-Step Checkout | **PARTIAL** | `checkout/CheckoutClient.tsx` | 4-step flow works in UI. **Entirely client-side**: validates form, does `setTimeout` simulation, no server action call, no real order created |
| 8 | Deals & Offers Page | **PARTIAL** | `deals/DealsPageClient.tsx` | UI is polished. Uses hardcoded `MOCK_DEALS` array. Not connected to DB. Deal filtering by date works on client |
| 9 | User Account (Profile, Orders, Addresses, Wishlist) | **PARTIAL** | `/account/*` | All pages render. Dashboard shows hardcoded mock user. Orders empty state (MOCK_ORDERS=[]). Order detail shows placeholder text. Addresses and wishlist in localStorage only. Profile has hardcoded mock data |
| 10 | Responsive Design | **WORKING** | Global + all pages | Mobile hamburger, desktop nav, responsive grids, touch-friendly targets |
| 11 | Admin Dashboard Overview | **PARTIAL** | `app/admin/page.tsx` | KPI cards show hardcoded numbers. Charts show "Chart coming soon" placeholders. No real data queries |
| 12 | Admin Order Management | **PARTIAL** | `app/admin/orders/page.tsx` | Table renders from `MOCK_ORDERS`. Order detail has mock data with full UI. No real DB connection |
| 13 | Admin Product Management (CRUD) | **PARTIAL** | `app/admin/products/*` | Table, Add form, Edit form all render. Forms `console.log` on submit and redirect — no server action called, no data persists |
| 14 | Admin Customer Management | **PARTIAL** | `app/admin/customers/page.tsx` | Table from `MOCK_CUSTOMERS`. Detail page from `MOCK_CUSTOMER`. No real data |
| 15 | Admin Analytics | **PARTIAL** | `app/admin/analytics/page.tsx` | KPI cards hardcoded. Charts show "Chart coming soon". Popular products from mock. Conversion funnel data is hardcoded |
| 16 | Admin Returns Management | **PARTIAL** | `app/admin/returns/page.tsx` | Table from `MOCK_RETURNS`. Approve/reject works in-memory. No server persistence |
| 17 | Admin Courier / Tracking Integration | **PARTIAL** | `admin/orders/[id]/page.tsx` | Courier assignment form exists in order detail. Save updates local state only. No server action |
| 18 | Admin Deal Management (CRUD) | **PARTIAL** | `app/admin/deals/*` | Table and form from mock. New deal form `console.log` on submit. No persistence |
| 19 | Admin Category Management | **MISSING** | No route in build output | `/admin/categories` not listed in build. No actual page implemented despite being in TASKS.md |
| 20 | Admin Newsletter Subscribers | **MISSING** | No route in build output | `/admin/newsletter` not listed in build. No page implemented |
| 21 | Authentication — Registration & Login | **PARTIAL** | `auth/login/LoginClient.tsx`, `auth/register/RegisterClient.tsx` | Forms exist with validation. **Login uses `setTimeout` simulation** — does not call NextAuth `signIn`. Register also simulated |
| 22 | Seed Script | **MISSING** | `scripts/seed.ts` does not exist | Referenced in TASKS.md and PRD. Not created |
| 23 | NextAuth Configuration | **WORKING** | `lib/auth.ts` | Properly configured with Credentials provider, JWT, callbacks |
| 24 | Middleware Route Protection | **PARTIAL** | `middleware.ts` | Checks cookies for session token and `next-auth.role` cookie. **Role cookie is never set** by any code |
| 25 | Server Actions (cart, auth, order, product) | **WORKING** | `lib/actions/*` | All written with Zod validation. **Never called from any page** |
| 26 | Services (business logic) | **WORKING** | `services/*` | All 12 services implemented. **Never called from any page** |
| 27 | Repositories (data access) | **WORKING** | `lib/repositories/*` | All 14 repositories with Drizzle queries. **Never called from any page** |

---

## Functional Reality (core journeys actually work end-to-end?)

| Journey | Works end-to-end? | Where it breaks / evidence |
|---------|-------------------|----------------------------|
| Browse catalog → filter → PDP → add to cart → cart → checkout → order confirmation | **NO** | Breaks at step 1: catalog uses in-memory mock data not DB. Add-to-cart writes to localStorage only. Checkout simulates order creation with `setTimeout` — no order is stored. Confirmation shows a fake order number |
| Register → login → account dashboard → view orders → view order detail | **NO** | Register simulates with `setTimeout` — no user created. Login also simulated — no real session. Account dashboard shows hardcoded mock user ("Ayesha Khan"). Orders shows empty state (`MOCK_ORDERS = []`). Order detail shows "Order details will appear once connected to the data layer." |
| Admin login → dashboard → manage products → add product → view in table | **NO** | Admin login form not implemented (same simulated login). Dashboard shows hardcoded numbers. Add Product form `console.log`s on submit and redirects — product never saved |
| Admin → order → assign courier → update status → customer sees tracking | **NO** | Courier assignment saves to local component state only. Order status update is in-memory. No data persists across page reload |
| Guest checkout → post-purchase account creation | **NO** | Checkout is client-side simulation. No real order is created, so there's nothing to associate with a new account |
| Add to wishlist → view wishlist → move to cart | **PARTIAL** | Wishlist uses localStorage. Adding/removing works within a session. Clears on browser data wipe. Cart move works from memory |

**Dead buttons / no-op handlers found:**
- Admin "Add Product" form: submit handler calls `console.log` + redirect — no API call (`app/admin/products/new/page.tsx:183-193`)
- Admin "New Deal" form: same pattern — `console.log` + redirect (`app/admin/deals/new/page.tsx:106-114`)
- Admin "Update Status" on order detail: updates local state only (`app/admin/orders/[id]/page.tsx:206-214`)
- Admin "Assign Courier": saves to local state only (`app/admin/orders/[id]/page.tsx:224-230`)
- Newsletter form in footer: posts to `/api/newsletter` — no such API handler exists
- Newsletter form on homepage: same — posts to `/api/newsletter`
- Sign Out button in Header: `// TODO: connect to signOut` — no-op
- LoginClient: `// Simulate login — TODO: replace with actual auth` — uses `setTimeout`
- RegisterClient: `// Simulate registration — TODO: replace with actual API call` — uses `setTimeout`
- Admin product delete: updates local `useState` only, doesn't call server action

**Fake/hardcoded data:**
- All 12 storefront products in `mock-data.ts` with empty image URLs
- Admin dashboard KPI: `PKR 4,280,000`, `1,284 orders`, `342 products`, `892 customers` — all hardcoded
- Admin analytics KPI: `PKR 1,280,000 revenue`, `384 orders`, `48,290 page views` — different hardcoded numbers from dashboard
- Admin orders: 8 hardcoded orders with fake customer names
- Admin customers: 8 hardcoded profiles
- Admin returns: 5 hardcoded return requests
- Admin deals: 5 hardcoded deals
- Account dashboard: hardcoded user "Ayesha Khan" — no real session
- Profile page: hardcoded name/email/phone
- Customer order detail: hardcoded timeline, items, courier info
- Deals page: 6 hardcoded deals with future dates
- Checkout: all payment data handled in-browser, never sent to server

---

## Quality & Design Conformance

| Dimension | Rating | Notes |
|-----------|--------|-------|
| Architecture vs docs | **EXCEEDS** | The documented layered architecture (repositories → services → server actions → components) is fully implemented in code. Every entity has a repo, service, validation schema, and types. However, this excellent architecture is NEVER actually wired to the pages |
| Code quality | **GOOD** | TypeScript strict mode, path aliases, clean component structure, proper separation of concerns. No `any` abuse found. Good Zod validation patterns. Some duplication in admin pages (each re-declares mock data). But: no dead-code elimination; unused imports like `ChevronDown` in ProductsPageClient, stale files (`.gitkeep` files) |
| UX vs design brief | **MEETS** | The UI faithfully implements the design brief: rose accent on neutral-50/100 base, Playfair Display headings, Inter body, generous whitespace, rounded-xl cards, proper focus rings, skeleton loading states, empty states with icons+CTAs. The visual design is production-quality. But product images are entirely missing (empty strings) |
| Documentation | **GAPS** | README, PRD, design-brief, market-research, and CONFORMANCE report are all present. README accurately describes the current state (notes mock data usage). However: CONFORMANCE report is nonsensical (maps every feature to wrong evidence files). No API documentation. No JSDoc on services |
| Accessibility / responsive | **GOOD** | aria-labels on icon buttons, focus-visible rings, semantic HTML, responsive breakpoints, mobile drawer navigation, reduced-motion support. Missing: skip-to-content link, some form labels are placeholder-only without visible `<label>` |

---

## Findings (prioritized — these become the fix punch-list)

### CRITICAL (blocks release / core workflow broken / build red)

- **F-001 — Entire app uses mock data instead of real database queries**
  - Where: Every page in `app/products/`, `app/admin/`, `app/account/`, `app/cart/`, `app/checkout/`, `app/deals/`, `app/auth/`
  - Problem: Not a single page calls a service or server action to read/write real data. The full repository+service+server-action layer exists but is never invoked. The app is a read-only shell with hardcoded fake data.
  - Fix: Wire every page to call the appropriate service/repository. Start with the storefront catalog (replacing `MOCK_PRODUCTS` with `ProductRepository.findAll()`), then cart (replace `localStorage` with server actions), then checkout (replace `setTimeout` simulation with real `processOrder` call), then admin pages (replace mock arrays with real repository calls).
  - Suggested agent: developer
  - Acceptance: Adding a product in admin → it appears in DB → catalog page shows it from DB → reload preserves it

- **F-002 — No seed script exists (`scripts/seed.ts`)**
  - Where: Project root `scripts/` directory
  - Problem: TASKS.md §5.19 and README both document a seed script to populate initial data. It was never created. The database is empty so even after wiring, the app has no data.
  - Fix: Create `scripts/seed.ts` that inserts 8 categories, 1 admin user (admin@orzu.com / Admin123!), 2-3 products per category with placeholder images, 1 sample flash sale deal, and is idempotent (skips if admin exists).
  - Suggested agent: developer
  - Acceptance: `npx tsx scripts/seed.ts` runs without error, DB is populated, admin can log in

- **F-003 — Login and registration are simulated with setTimeout, not real NextAuth**
  - Where: `app/auth/login/LoginClient.tsx:61-70`, `app/auth/register/RegisterClient.tsx:36-42`
  - Problem: Both forms have comments `// TODO: replace with actual auth / signIn call` and use `await new Promise(resolve => setTimeout(resolve, 1200))` to simulate. No user is actually created or authenticated.
  - Fix: Wire login to call `signIn('credentials', {email, password, redirect: false})`. Wire register to call `registerUser` server action, then auto-sign-in. Set the role cookie in middleware or NextAuth callback so the admin check works.
  - Suggested agent: developer
  - Acceptance: Logging in with valid credentials creates a real session; accessing `/admin` redirects non-admins

- **F-004 — No real cart or order persistence — localStorage-only**
  - Where: `app/cart/CartPageClient.tsx`, `app/checkout/CheckoutClient.tsx`, `components/storefront/Header.tsx`, `app/products/[slug]/ProductDetailClient.tsx`
  - Problem: Cart items are stored in `localStorage` only. On browser data wipe or different device, the cart is empty. Checkout creates no real order — it calls `clearCart()` and shows a confirmation screen with a locally-generated order number. No order is persisted to the database.
  - Fix: Replace localStorage cart with server actions (`addToCartAction`, `updateCartItemAction`, `removeFromCartAction`). Wire checkout to call the `submitCheckout` server action which creates an order via `checkout-service.ts`. Add guest session ID tracking via cookies.
  - Suggested agent: frontend-studio + developer
  - Acceptance: Adding items to cart persists across page reload. Completing checkout creates a real order in the DB visible in admin.

### HIGH (major feature missing/partial; bad UX on a core path)

- **F-005 — Admin charts are "Chart coming soon" placeholders**
  - Where: `app/admin/page.tsx:77-96`, `app/admin/analytics/page.tsx:76-96`
  - Problem: The admin dashboard and analytics page both render `ChartPlaceholder` components showing a spinner and "Chart coming soon" text. No SVG charting implementation exists.
  - Fix: Implement lightweight SVG-based charts (line chart for sales trend, bar chart for traffic, pie/donut for category distribution). The analytics service (`services/analytics-service.ts`) already has the data methods — wire them.
  - Suggested agent: frontend-studio
  - Acceptance: Admin dashboard shows real chart visualizations with data from the DB

- **F-006 — Customer order detail shows placeholder text**
  - Where: `app/account/orders/[id]/OrderDetailClient.tsx:75-96`
  - Problem: The order detail page reads `// TODO: fetch real order data from service` and shows three placeholder sections: "Order details will appear once connected to the data layer.", "Address details will appear here.", "Tracking information will appear here when assigned."
  - Fix: Wire the order detail page to call `orderService.getOrderDetail(orderId)` and render real data (items, shipping address, courier info, status timeline).
  - Suggested agent: frontend-studio
  - Acceptance: Clicking an order shows real items, address, tracking, and status timeline from the DB

- **F-007 — Homepage hero is static, not a carousel slider**
  - Where: `app/page.tsx:11-40`
  - Problem: The PRD requires an "auto-rotating carousel showcasing featured/top-selling bags with CTAs". The current implementation is a static section with a single headline and two CTAs. No slides, no rotation, no product imagery.
  - Fix: Build a HeroSlider component with auto-rotating crossfade slides, product images, gradient overlays, Playfair Display headlines, and manual navigation arrows. Gracefully degrade to static brand intro when no slides.
  - Suggested agent: frontend-studio
  - Acceptance: Homepage hero auto-rotates through slides; gracefully shows static content when no deals/featured products exist

- **F-008 — Missing routes: `/admin/categories` and `/admin/newsletter`**
  - Where: Build output shows these routes are absent. TASKS.md §5.16 (Category CRUD) and §5.18 (Newsletter Subscribers) promise them.
  - Problem: The admin sidebar in `AdminLayoutClient.tsx` does not include links for categories or newsletter. No page files exist at `app/admin/categories/` or `app/admin/newsletter/`.
  - Fix: Create the category management page (tree table + add/edit form) and newsletter subscribers page (email table + export). Add them to the admin sidebar nav items.
  - Suggested agent: developer
  - Acceptance: Navigation to `/admin/categories` shows a functioning category CRUD; `/admin/newsletter` shows subscriber list

### MEDIUM (incomplete states, quality issues, minor broken paths)

- **F-009 — All product images are empty strings**
  - Where: `components/storefront/mock-data.ts` — every `image` and all `images[]` entries are `''`
  - Problem: The catalog, PDP, cart, checkout, wishlist — everywhere a product image should appear — shows an empty `ShoppingBag` placeholder icon instead. No image handling form (file upload) in admin product form — it only accepts URLs as text input (per TASKS §5.10 but file upload not implemented).
  - Fix: For the mock phase, add placeholder product images (colored backgrounds with bag icons or placeholder image URLs). For production, implement actual image upload to `/public/products/` in the admin product form.
  - Suggested agent: design-skill-composer + developer
  - Acceptance: Product cards show images instead of empty placeholder; admin can upload product images

- **F-010 — Footer customer service links all 404**
  - Where: `components/storefront/Footer.tsx` — links to `/returns`, `/shipping`, `/about`, `/contact`, `/faq`
  - Problem: None of these routes exist in the app. All five footer links lead to 404 pages.
  - Fix: Either create simple static content pages for each, or remove the links. Given these are out of scope for v1 (per PRD §8), the links should be removed or conditionally hidden.
  - Suggested agent: developer
  - Acceptance: Footer has no dead links; either pages exist or links are removed

- **F-011 — Vitest configuration broken (ESM/CJS error)**
  - Where: `vitest.config.ts` and `tests/setup.ts`
  - Problem: Running `npm test` fails with `ERR_REQUIRE_ESM` because vitest 3 requires ESM config. The tsconfig does not have `"module": "ESNext"` for the test config.
  - Fix: Update vitest config to use ESM format or add `--experimental-vm-modules` to test script. Alternatively configure vitest to use CommonJS compatible settings.
  - Suggested agent: developer
  - Acceptance: `npm test` passes on existing tests

- **F-012 — Admin product edit route uses numeric IDs but mock data uses string IDs**
  - Where: `app/admin/products/page.tsx` uses `onRowClick` routing to `/admin/products/${item.id}/edit` where `item.id` is a string like `'1'`
  - Problem: The route template works for mock strings, but the actual database uses UUIDs. The admin pages use sequential numeric IDs which won't match real DB UUIDs. This affects products, orders, customers, returns, and deals.
  - Fix: Use UUID-based routing consistent with the schema. The admin components must handle UUIDs in URLs.
  - Suggested agent: developer
  - Acceptance: Clicking a product row navigates to the correct UUID-based edit URL

- **F-013 — Role cookie in middleware never set**
  - Where: `middleware.ts:14` reads `request.cookies.get('next-auth.role')?.value` for admin check
  - Problem: No code ever sets the `next-auth.role` cookie. The middleware will always see non-admin for every user, redirecting all admin access to home page.
  - Fix: Set the role cookie in a NextAuth callback (e.g., `signIn` callback) or use a different Edge-compatible role-checking mechanism.
  - Suggested agent: developer
  - Acceptance: Admin login redirects to admin pages without being blocked by middleware

- **F-014 — Admin routes not listed in sidebar: categories, newsletter, analytics (linked), deals**
  - Where: `app/admin/AdminLayoutClient.tsx` NAV_ITEMS array
  - Problem: The admin sidebar nav only shows 7 items (Dashboard, Orders, Products, Customers, Analytics, Returns, Deals). Missing: Categories, Newsletter. Analytics is listed but rendered as a link.
  - Fix: Add Categories and Newsletter nav items to the sidebar, linking to the respective routes.
  - Suggested agent: frontend-studio
  - Acceptance: Admin sidebar shows all available management sections

- **F-015 — Cart checkout free shipping threshold inconsistency**
  - Where: `app/cart/CartPageClient.tsx` uses `FREE_SHIPPING_THRESHOLD = 3000`, `app/checkout/CheckoutClient.tsx` uses `subtotal >= 3000 ? 0 : 250`, services `cart-service.ts` uses `SHIPPING_THRESHOLD = 5000`
  - Problem: The storefront pages and the service layer have different free-shipping thresholds (Rs. 3,000 vs Rs. 5,000). The PDP trust badges say "Free shipping over Rs. 3,000".
  - Fix: Unify to a single constant (Rs. 3,000 per the PDP badge or the higher value as business decides).
  - Suggested agent: developer
  - Acceptance: Free shipping threshold is consistent across cart, checkout, PDP, and services

- **F-016 — Newsletter form posts to nonexistent API endpoint**
  - Where: `app/page.tsx:55` (`action="/api/newsletter"`), `components/storefront/Footer.tsx:89` (`action="/api/newsletter"`)
  - Problem: No API route `/api/newsletter` exists. Submitting the form will POST to `/api/newsletter` which returns a 404.
  - Fix: Create an API route or server action for newsletter subscription. Wire it to `NewsletterRepository.subscribe()`.
  - Suggested agent: developer
  - Acceptance: Submitting the newsletter form saves the email and shows a success message

### LOW (polish, copy, nice-to-haves)

- **F-017 — `.gitkeep` files left in empty directories**
  - Where: `components/admin/.gitkeep`, `components/storefront/.gitkeep`, `components/ui/.gitkeep`, `lib/actions/.gitkeep`, `lib/repositories/.gitkeep`
  - Problem: Git placeholder files left as stale artifacts. The directories now have real files.
  - Fix: Remove all `.gitkeep` files from non-empty directories.
  - Suggested agent: developer
  - Acceptance: No stale `.gitkeep` files in the repository

- **F-018 — Homepage missing trending products (shows skeletons only)**
  - Where: `app/page.tsx:47-56` — Trending section renders 4 skeleton divs with no data loading
  - Problem: The homepage "Trending Now" section shows skeleton placeholders indefinitely. No data is ever fetched to populate them.
  - Fix: Fetch trending/featured products from service and render ProductCard components. Fall back to EmptyState if none exist.
  - Suggested agent: frontend-studio
  - Acceptance: Homepage trending section shows real products from the database

- **F-019 — No ActiveFilterTag component implemented**
  - Where: TASKS.md §3.3 lists `ActiveFilterTag` as unchecked `[ ]`
  - Problem: The UI component for active filter chips with remove buttons was never built. The filter panel uses inline buttons for clearing each filter, but not the reusable chip component.
  - Fix: Build `ActiveFilterTag` component and use it in the filter panel.
  - Suggested agent: frontend-studio
  - Acceptance: Active filters display as removable chips

- **F-020 — No lint script configured in package.json**
  - Where: `package.json` scripts
  - Problem: No `lint` or `eslint` command is defined. ESLint is not in devDependencies (Next.js 15 ships without it by default when using Turbopack).
  - Fix: Install and configure ESLint with `next lint` setup, or add a basic eslint config.
  - Suggested agent: developer
  - Acceptance: `npm run lint` executes and produces output

- **F-021 — Missing `Skeleton` UI component**
  - Where: TASKS.md §3.2 — Skeleton is unchecked `[ ]`
  - Problem: The app uses inline `animate-pulse bg-stone-200 rounded` classes directly instead of a reusable Skeleton component. Not a functional issue but inconsistent with the design system.
  - Fix: Build a `Skeleton` UI component with variants (text, card, image, table-row) and replace inline skeleton divs.
  - Suggested agent: frontend-studio
  - Acceptance: Skeleton component is available and used consistently

- **F-022 — `useProductFilters` hook not implemented**
  - Where: TASKS.md §5.3 lists `hooks/useProductFilters.ts` as unchecked `[ ]`
  - Problem: Filter state management is done inline in `ProductsPageClient.tsx` without a reusable hook.
  - Fix: Extract URL search param reading/writing into a reusable `useProductFilters` hook with debounced input.
  - Suggested agent: developer
  - Acceptance: Filter logic is extracted into a testable hook

---

## Enhancements (beyond the spec — make it genuinely great)

1. **Add real product placeholder images**: Before seed data is finalized, generate placeholder SVG or colored background images for each product category so the storefront doesn't show empty boxes.

2. **Implement the checkout stock atomicity**: The `checkout-service.ts` already has the atomic stock decrement logic (`UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`). This is a genuine differentiator — make it work end-to-end.

3. **Add a skip-to-content link**: An accessibility quick-win that PRD doesn't require but significantly improves keyboard navigation.

4. **Product image upload in admin**: The admin "Add Product" form accepts URLs only. Adding a file upload widget (drag-and-drop) that stores images to `/public/products/` would complete the product management story.

5. **Dark mode toggle**: The design brief mentions "light-default-with-toggle" as the theme mode, but no dark mode implementation exists in the Tailwind config or any page.

---

## Scorecard

- Total features (from PRD/TASKS): **27** · Working: **3** · Partial: **19** · Missing: **3** · Broken: **2**
- Critical findings: **4** (F-001, F-002, F-003, F-004)
- High findings: **4** (F-005, F-006, F-007, F-008)
- Medium findings: **8** (F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016)
- Low findings: **6** (F-017, F-018, F-019, F-020, F-021, F-022)
