# ORZU — Ladies Bags E-Commerce — Implementation Plan

> Generated from docs/PRD.md, docs/design-brief.md (§16 layered architecture), and docs/market-research.md

**Stack**: Next.js 15 App Router + React 19 + TypeScript 5.7 strict + Drizzle ORM + libSQL + Tailwind CSS v3.4 + lucide-react
**Architecture**: Layered (src/app/, components/ui/, components/storefront/, components/admin/, services/, lib/repositories/, hooks/)
**Patterns**: Repository pattern, Service layer, Custom hooks, Zod schemas at boundaries, Server Components for data fetching

---

## Phase 1: Foundation
> Scaffold Next.js project, configure tooling, set up type-safe package scripts.

### 1.1 Project Initialization & Package Configuration
- [x] Initialize Next.js 15 project with `create-next-app` (App Router + TypeScript + Tailwind)
  - [x] Verify `next.config.ts` with `turbo` config, image domains, experimental settings
  - [x] Set `strict: true` in tsconfig.json with path aliases (`@/*` → `/*`)
- [x] Install runtime dependencies: `@libsql/client`, `drizzle-orm`, `lucide-react`, `next`, `react`, `react-dom`
- [x] Install dev dependencies: `drizzle-kit`, `@types/*`, `tailwindcss`, `postcss`, `autoprefixer`, `vitest`, `@testing-library/*`, `typescript`
- [x] Configure `next.config.mjs` — minimal config, Turbopack enabled via `next dev --turbo`
- [x] Configure `tailwind.config.ts` — extend with `rose`, `stone`, `emerald`, `amber`, `sky` color families; Inter + Playfair Display + JetBrains Mono font families; custom shadows, animations, backdrop-blur
- [x] Configure `postcss.config.mjs` (Tailwind + autoprefixer)

### 1.2 Global Styles & Entry Points
- [x] Write `app/globals.css` — `@tailwind base/components/utilities`, base layer resets, CSS custom properties for typography/motion/accent, custom scrollbar, `.focus-ring` utility class, `.surface-glass` component, `.skeleton` shimmer, prefers-reduced-motion support, dark mode selectors
- [x] Write `app/layout.tsx` — root layout: metadata with title template, SEO description+keywords, semantic html/body with font-sans + antialiased, suppressHydrationWarning
- [x] Write `app/page.tsx` — homepage with hero section (Playfair Display headline, dual CTAs), brand story section, trending grid skeleton placeholders, newsletter section, full footer

### 1.3 Folder Structure (Layered Architecture — Brief §16)
- [x] Create directory tree:
  ```
  app/                  (Next.js App Router pages)
  components/
  ├── ui/               (Design-system primitives)
  ├── storefront/       (Customer-facing components)
  └── admin/            (Admin components)
  hooks/                (Custom React hooks)
  services/             (Business logic)
  lib/
  ├── db.ts             (Drizzle client — Turso/local fallback)
  ├── schema.ts         (All sqliteTable definitions + $inferSelect/$inferInsert)
  ├── repositories/     (Repository pattern)
  ├── actions/          (Server Actions)
  ├── types.ts          (Shared TypeScript enums, interfaces, response wrappers)
  └── design-tokens.ts  (Shared design constants from design-brief.md)
  data/                 (Local SQLite DB)
  tests/                (Vitest setup)
  ```
- [x] Run `npm install --legacy-peer-deps`
- [x] Run `npx drizzle-kit push --force` to create local SQLite database schema

---

## Phase 2: Data Layer
> Type system, database schema, Zod validations, repositories, and services.

### 2.1 Shared TypeScript Types
- [x] Write `lib/types.ts` — all domain enums and reusable types:
  - [x] `OrderStatus`, `PaymentStatus`, `ProductStatus`, `ReturnStatus`, `CourierStatus`, `DealType`, `UserRole` enums
  - [x] `AuthUser`, `Category`, `Product`, `ProductImage`, `ProductColor`, `ProductSize`, `Address`, `Cart`, `CartItem` interfaces
  - [x] `Order`, `OrderItem`, `OrderStatusHistory`, `WishlistItem`, `ReturnRequest`, `CourierAssignment`, `Deal`, `DealProduct`, `NewsletterSubscriber`, `PageVisit` interfaces
  - [x] Filter/Search param interfaces: `ProductFilters`, `OrderFilters`, `AdminTableFilters`, `PaginationParams`
  - [x] Response wrapper types: `PaginatedResponse<T>`, `ApiResponse<T>`, `ServerActionResponse<T>`

### 2.2 Database Schema (Drizzle + libSQL)
- [x] Write `lib/db.ts` — Drizzle client: reads `TURSO_DATABASE_URL` (prod) with fallback to `file:./data/app.db` (dev); exports `db` singleton
- [x] Write `lib/schema.ts` — all Drizzle `sqliteTable()` definitions with `$inferSelect`/`$inferInsert` exports:
  - [x] `authUsers` table — id (uuid PK), name, email (unique), phone, passwordHash, role (customer/admin), createdAt, updatedAt
  - [x] `categories` table — id, name, slug (unique), description, parentId (FK self-ref), image, sortOrder, createdAt
  - [x] `products` table — id, name, slug (unique), description, sku (unique), categoryId (FK), price, discountPrice, material, stock, status (active/draft), isNew, isTrending, tags, createdAt, updatedAt
  - [x] `productImages` table — id, productId (FK → cascade), url, alt, sortOrder
  - [x] `productColors` table — id, productId (FK → cascade), name, hexCode
  - [x] `productSizes` table — id, productId (FK → cascade), name
  - [x] `addresses` table — id, userId (FK → cascade), label, fullName, phone, street, city, province, country, isDefault, createdAt
  - [x] `carts` table — id, userId (nullable FK), sessionId (nullable), createdAt, updatedAt
  - [x] `cartItems` table — id, cartId (FK → cascade), productId (FK), color, size, quantity, createdAt
  - [x] `orders` table — id, orderNumber (unique), userId (nullable FK), email, status, subtotal, shippingCost, discount, total, paymentMethod, paymentStatus, shippingAddressId (FK), coupon, notes, createdAt, updatedAt
  - [x] `orderItems` table — id, orderId (FK → cascade), productId (FK), productName, productImage, color, size, quantity, unitPrice, totalPrice
  - [x] `orderStatusHistory` table — id, orderId (FK → cascade), status, note, createdBy (FK), createdAt
  - [x] `wishlistItems` table — id, userId (FK → cascade), productId (FK), createdAt; UNIQUE(userId, productId)
  - [x] `returnRequests` table — id, orderId (FK), orderItemId (FK), userId (FK), reason, status, adminNote, refundAmount, createdAt, updatedAt
  - [x] `courierAssignments` table — id, orderId (FK → unique), courierName, trackingId, status, createdAt, updatedAt
  - [x] `deals` table — id, title, description, type (percentage/fixed/bundle/flash_sale), discountValue, minPurchase, startDate, endDate, isActive, image, createdAt
  - [x] `dealProducts` table — id, dealId (FK → cascade), productId (FK); UNIQUE(dealId, productId)
  - [x] `newsletterSubscribers` table — id, email (unique), subscribedAt, isActive
  - [x] `pageVisits` table — id, path, sessionId, userId (nullable), timestamp
- [x] Write `drizzle.config.ts` — pointing at `lib/schema.ts`, output to `drizzle/`, dialect: `sqlite`
- [x] Create empty `data/` directory with `.gitkeep` (for local SQLite DB)

### 2.3 Zod Validation Schemas
- [x] Write `lib/validations.ts` — Zod schemas for every data boundary:
  - [x] `loginSchema`, `registerSchema` — auth form validation
  - [x] `productSchema`, `productFormSchema` — product create/edit (with image, color, size arrays)
  - [x] `categorySchema` — category create/edit
  - [x] `addressSchema` — shipping address form
  - [x] `orderSchema` — checkout submission
  - [x] `dealSchema` — deal create/edit with date range validation
  - [x] `returnRequestSchema` — return reason form
  - [x] `courierAssignmentSchema` — courier + tracking ID form
  - [x] `profileUpdateSchema` — user profile edit
  - [x] `newsletterSchema` — email-only subscription
  - [x] `searchParamsSchema` — URL query param parsing for filters
  - [x] `paginationSchema` — limit/offset validation

### 2.4 Repositories (Brief §16 — Repository pattern applied)
- [x] Write `lib/repositories/UserRepository.ts` — findById, findByEmail, create, updateProfile
- [x] Write `lib/repositories/CategoryRepository.ts` — findAll, findById, findBySlug, create, update, remove, findChildren, findRoots
- [x] Write `lib/repositories/ProductRepository.ts` — findAll (with filters, sort, pagination), findById, findBySlug (with images/colors/sizes), findByCategory, searchByName, create (transaction with images/colors/sizes), update (transaction replacing images/colors/sizes), remove, updateStock
- [x] Write `lib/repositories/OrderRepository.ts` — findAll (with filters, pagination), findById (with items, address, courier, statusHistory), findByUser, create (transaction with items + stock decrement), updateStatus (with status history entry), getSalesTrend
- [x] Write `lib/repositories/AddressRepository.ts` — findByUser, findById, create (with default handling), update, remove, setDefault (transaction)
- [x] Write `lib/repositories/CartRepository.ts` — findByUserOrSession, findOrCreate, addItem (increment if duplicate), updateItemQuantity, removeItem, clearCart, getCartItems (joined with products), getCartSummary
- [x] Write `lib/repositories/WishlistRepository.ts` — findByUser (joined with products), addItem (idempotent), removeItem, isWishlisted
- [x] Write `lib/repositories/ReturnRepository.ts` — findAll (with filters, pagination), findById, create, updateStatus
- [x] Write `lib/repositories/CourierRepository.ts` — findByOrder, upsert (create-or-update by orderId), updateStatus
- [x] Write `lib/repositories/DealRepository.ts` — findAll, findActive, findExpired, findById, create, update, remove, findDealProducts, setDealProducts
- [x] Write `lib/repositories/NewsletterRepository.ts` — subscribe (re-activates if previously unsubscribed), unsubscribe, findAll, isSubscribed
- [x] Write `lib/repositories/PageVisitRepository.ts` — recordVisit, getTrafficStats (daily), getTopPages, getConversionFunnel (5-step)
- [x] Write `lib/repositories/index.ts` — barrel export for all repos

### 2.5 Services (Brief §16 — Service layer applied)
- [x] Write `services/auth-service.ts` — register, login (with NextAuth JWT callbacks), getSessionUser, isAdmin
- [x] Write `services/product-service.ts` — getFilteredProducts, getProductBySlug, getRelatedProducts, getFeaturedProducts, searchProducts, getTrendingProducts, createProduct, updateProduct, deleteProduct
- [x] Write `services/cart-service.ts` — getOrCreateCart, addToCart, updateCartItem, removeFromCart, mergeGuestCartToUser, getCartSummary
- [x] Write `services/checkout-service.ts` — validateStock, processOrder (atomic transaction: create order + items, decrement stock, clear cart), generateOrderNumber
- [x] Write `services/order-service.ts` — getUserOrders, getOrderDetail, updateOrderStatus, getSalesTrendData
- [x] Write `services/return-service.ts` — submitReturn, approveReturn, rejectReturn, processRefund
- [x] Write `services/courier-service.ts` — assignCourier, getTrackingStatus, updateCourierStatus
- [x] Write `services/deal-service.ts` — getActiveDeals, getDealById, checkExpiredDeals, calculateDiscount
- [x] Write `services/analytics-service.ts` — getKpiMetrics, getSalesTrend, getCategoryDistribution, getPopularProducts, getVisitorStats, getConversionFunnel
- [x] Write `services/wishlist-service.ts` — toggleWishlist, getUserWishlist, isInWishlist
- [x] Write `services/newsletter-service.ts` — subscribe, unsubscribe, getSubscribers, isSubscribed

---

## Phase 2.6: Custom Hooks (Client-Side State Management)
> Client hooks for cart, wishlist, and search debounce — localStorage-persisted with useReducer pattern.

### 2.6.1 Cart Hook
- [x] Write `hooks/useCart.ts` — useReducer-based state management; localStorage persist/restore; actions: addItem (dedup by productId+color+size), updateQuantity, removeItem, clearCart, isInCart; derived: itemCount (sum of quantities), subtotal (price × quantity); loading/error states

### 2.6.2 Wishlist Hook
- [x] Write `hooks/useWishlist.ts` — localStorage-persisted set of product IDs; toggle, isWishlisted, clear; loading state

### 2.6.3 Debounce Hook
- [x] Write `hooks/useDebounce.ts` — generic debounce `useDebounce<T>(value, delay=300)` with cleanup on unmount

### 2.6.4 Barrel Export
- [x] Write `hooks/index.ts` — re-exports `useCart`, `CartItemData`, `UseCartReturn`, `useWishlist`, `UseWishlistReturn`, `useDebounce`

## Phase 2.7: Server Actions (Data Mutation Boundaries)
> Server Actions following 'use server' directive pattern — Zod validation, service delegation, cache revalidation.

### 2.7.1 Cart Server Actions
- [x] Write `lib/actions/cart-actions.ts` — `addToCartAction`, `updateCartItemAction`, `removeFromCartAction`, `clearCartAction`; all return `ServerActionResponse<T>`; revalidatePath('/cart')

### 2.7.2 Auth Server Actions
- [x] Write `lib/actions/auth-actions.ts` — `registerAction` (registerSchema validation → registerUser), `loginAction` (loginSchema → NextAuth signIn), `logoutAction` (NextAuth signOut → redirect /)

### 2.7.3 Order Server Actions
- [x] Write `lib/actions/order-actions.ts` — `createOrderAction` (checkoutSchema validation → processOrder with items), `updateOrderStatusAction` (OrderStatus enum → updateOrderStatus); revalidatePath

### 2.7.4 Product Server Actions
- [x] Write `lib/actions/product-actions.ts` — `createProductAction`, `updateProductAction`, `deleteProductAction` (all with productFormSchema validation → product service); revalidatePath

### 2.7.5 Barrel Export
- [x] Write `lib/actions/index.ts` — re-exports all server actions from cart, auth, order, and product modules

---

## Phase 3: Design System
> Shared UI primitives from design-brief.md — every pixel styled to spec (§3–§8).

### 3.1 Form Controls
- [x] Button (`src/components/ui/Button.tsx`) — variants: primary (rose-600), secondary (outline stone-300), ghost, danger (rose-600); sizes: sm/md/lg; disabled state with opacity; loading spinner (Loader2 animate-spin); aria-label support
- [x] Input (`src/components/ui/Input.tsx`) — text/number/email/password types; error state (red border + text-xs text-rose-600 message); stone-200 border, focus:ring-2 ring-rose-500/40; forwardRef; icon slot (left/right)
- [x] Textarea (`src/components/ui/Textarea.tsx`) — resizable vertical; same styling as Input; character count optional
- [x] Select (`src/components/ui/Select.tsx`) — native `<select>` with styled wrapper; placeholder option; error state
- [x] QuantitySelector (`src/components/ui/QuantitySelector.tsx`) — minus/number/plus layout; min=1 validation; disabled state when stock reached

### 3.2 Feedback & Containers
- [x] Card (`src/components/ui/Card.tsx`) — bg-white, border-stone-200, rounded-xl, p-6; no shadow; optional hover state
- [x] Badge (`src/components/ui/Badge.tsx`) — variants: new (emerald), sale (rose), trending (amber), default (stone); small pill shape
- [x] Modal (`src/components/ui/Modal.tsx`) — center scale-95→100 animation; backdrop-blur-sm overlay; Escape to close; focus trap; aria-modal; mobile: full-width with margin
- [x] ConfirmDialog (`src/components/ui/ConfirmDialog.tsx`) — wraps Modal; title, description, Cancel + Confirm (danger variant) buttons; "Are you sure?" pattern
- [x] Spinner (`src/components/ui/Spinner.tsx`) — Loader2 animate-spin; aria-label="Loading"; sizes sm/md/lg
- [x] Toast (`src/components/ui/Toast.tsx`) — top-right slide-in; variants: success (emerald), error (rose), info (sky); auto-dismiss 4s; stackable; close button; powered by `sonner` or custom context
- [x] EmptyState (`src/components/ui/EmptyState.tsx`) — icon-in-circle (stone-200 circle, stone-500 icon) + headline (stone-800) + description (stone-500) + optional primary CTA button
- [ ] Skeleton (`src/components/ui/Skeleton.tsx`) — animate-pulse bg-stone-200 rounded; variants: text, card, image, table-row; customizable dimensions via className

### 3.3 Navigation Primitives
- [x] Breadcrumbs (`src/components/ui/Breadcrumbs.tsx`) — chevron-separated links; current page non-linked, stone-500; product category breadcrumb support
- [x] Pagination (`src/components/ui/Pagination.tsx`) — prev/next buttons + page numbers + total count display; URL query param integration; disabled states at boundaries
- [ ] ActiveFilterTag (`src/components/ui/ActiveFilterTag.tsx`) — chip with label + X remove button; stone-200 bg, rose-500 remove icon
- [x] CountdownTimer (`src/components/ui/CountdownTimer.tsx`) — days:hrs:mins:secs display; auto-updates every second via `useInterval`; expires gracefully at zero

### 3.4 Product Display Primitives
- [x] ProductCard (`src/components/storefront/ProductCard.tsx`) — image (Next/Image with lazy loading), badge (Badge component), name (font-semibold), price (with discount strikethrough), wishlist heart icon; hover: image scale-105 + detail row slide-up; mobile: tap-to-reveal
- [x] ImageGallery — built inline in ProductDetailClient with thumbnail strip + zoom-on-hover
- [ ] StarRating — deferred to v2 (not in PRD §3)

---

## Phase 4: Layout & Routing
> App shell, navigation, route stubs, responsive layouts.

### 4.1 App Shell & Navigation
- [x] StorefrontHeader (`src/components/storefront/Header.tsx`) — sticky top bar (bg-white/95 backdrop-blur-sm border-b neutral-200); Logo (links to /); nav links; SearchBar (expandable input); wishlist heart icon; cart icon with count badge; account/login dropdown; z-50
  - [x] Desktop: full nav link bar
  - [x] Mobile (< 768px): hamburger icon → slide-in drawer with full nav
- [x] StorefrontFooter (`src/components/storefront/Footer.tsx`) — bg-neutral-50 border-t neutral-200; category links (8 top-level), Customer Service links, NewsletterSignup form, social icons placeholder; grid layout on desktop, stacked on mobile
- [ ] AdminSidebar (`src/components/admin/AdminSidebar.tsx`) — collapsible vertical nav (persistent on desktop, slide-in on mobile); links: Dashboard, Orders, Products, Customers, Analytics, Returns, Deals; active route highlight (bg-rose-50 text-rose-600); lucide icons per item; collapse toggle
- [ ] AdminHeader (`src/components/admin/AdminHeader.tsx`) — top bar with hamburger (mobile sidebar toggle), page title, admin user avatar/dropdown, dark mode toggle
- [ ] AdminShell (`src/app/admin/layout.tsx`) — sidebar + header + `<main>` content area; auth check (redirects non-admins to /auth/login)
- [ ] AccountShell (`src/app/account/layout.tsx`) — sidebar nav (Orders, Addresses, Wishlist, Profile) + content area; auth check (redirects guests to /auth/login)

### 4.2 Route Stubs & Metadata
- [ ] Route `/(storefront)` — layout group for public pages
- [ ] Route `/` — Homepage stub (metadata: "ORZU — Premium Ladies Bags")
- [x] Route `/products` — Catalog page (metadata: dynamic from category)
- [x] Route `/products/[slug]` — PDP (metadata: dynamic from product)
- [x] Route `/cart` — Cart page (metadata: "Shopping Cart — ORZU")
- [x] Route `/checkout` — Checkout page (metadata: "Checkout — ORZU")
- [x] Route `/deals` — Deals page (metadata: "Deals & Offers — ORZU")
- [x] Route `/auth/login` — Login page (metadata: "Sign In — ORZU")
- [x] Route `/auth/register` — Register page (metadata: "Create Account — ORZU")
- [x] Route `/account` — Account dashboard (metadata: "My Account — ORZU")
- [x] Route `/account/orders` — Order history
- [x] Route `/account/orders/[id]` — Order detail
- [x] Route `/account/wishlist` — Wishlist
- [x] Route `/account/addresses` — Addresses
- [ ] Route `/admin` — Admin dashboard stub (metadata: "Dashboard — ORZU Admin")
- [ ] Route `/admin/orders` — Order management stub
- [ ] Route `/admin/orders/[id]` — Order detail stub
- [ ] Route `/admin/products` — Product management stub
- [ ] Route `/admin/products/new` — Add product stub
- [ ] Route `/admin/products/[id]/edit` — Edit product stub
- [ ] Route `/admin/customers` — Customer management stub
- [ ] Route `/admin/customers/[id]` — Customer detail stub
- [ ] Route `/admin/analytics` — Analytics stub
- [ ] Route `/admin/returns` — Returns stub
- [ ] Route `/admin/deals` — Deals management stub
- [ ] Route `/admin/categories` — Category management stub
- [ ] Route `/admin/newsletter` — Newsletter subscribers stub
- [ ] Route `/account/profile` — Profile edit stub (metadata: "My Profile — ORZU")

---

## Phase 5: Features
> Full implementation of every feature from PRD §3 Core Features + market-research table-stakes.

### 5.1 Authentication — Registration & Login
> Email+password auth via NextAuth.js Credentials provider. Guest checkout allowed.

- [ ] Auth configuration (`src/lib/auth.ts`) — NextAuth v5 with CredentialsProvider; bcrypt compare; JWT strategy; `callbacks.jwt` and `callbacks.session` to attach role + userId; pages config for signIn redirect
- [ ] `src/app/api/auth/[...nextauth]/route.ts` — NextAuth route handler
- [ ] `src/middleware.ts` — checks `auth()` session; `/admin/*` routes require `role: 'admin'` (redirect to /auth/login if not authenticated, redirect to / if not admin)
- [ ] `src/hooks/useAuth.ts` — `useSession` wrapper, `isAdmin`, `isAuthenticated`, `currentUser` helpers
- [ ] Login form (`src/components/storefront/LoginForm.tsx`) — email + password inputs; Zod validation (loginSchema); submit → signIn("credentials"); error display (invalid credentials); "Remember me" checkbox; link to register; success redirect to prev page or /
- [ ] Register form (`src/components/storefront/RegisterForm.tsx`) — name, email, phone, password, confirm password; Zod validation (registerSchema); submit → api call → auto sign-in; success toast; link to login
- [ ] Route `/auth/login` page — renders LoginForm with centered card layout, brand logo above
- [ ] Route `/auth/register` page — renders RegisterForm with centered card layout
- [ ] Post-purchase account prompt — shown on order confirmation for guest checkout; inline banner ("Track your order! Create an account") with email pre-filled from checkout email, password input, "Create Account" button; dismissable "Continue as Guest" link; on success → auto-link order to new account
- [ ] Auth UI states: loading spinner on submit, disabled button while pending, inline field errors, "Invalid email or password" toast on failure, success redirect on completion

### 5.2 Homepage — Hero Slider & Featured Collections
> Brand's signature surface — full-bleed hero with auto-rotating slides (design-brief §10), trending collections, brand story, newsletter signup.

- [ ] `src/app/page.tsx` — Server Component; fetches featured products, categories, active deals; composes HeroSlider, TrendingGrid, BrandStory, NewsletterSection
- [ ] HeroSlider (`src/components/storefront/HeroSlider.tsx`) — full-bleed 100vw container; auto-rotating slides with smooth crossfade (CSS transition, 5s interval); each slide: product image (Next/Image), gradient overlay (rose-900/40→transparent), Playfair Display headline overlay, CTA button (Shop Now); manual prev/next arrows; dot indicators; graceful degradation when no slides (static brand intro "Discover ORZU — Elegance in Every Stitch")
- [ ] TrendingGrid (`src/components/storefront/TrendingGrid.tsx`) — 4-column responsive grid of ProductCard components; heading "Trending Now" in Playfair Display; "View All" link to /products
- [ ] BrandStory (`src/components/storefront/BrandStory.tsx`) — 2-column layout: image (brand photo) + text block; "Our Story" heading in Playfair Display; paragraph about ORZU craftsmanship; secondary CTA "Explore Collections"
- [ ] NewsletterSection (`src/components/storefront/NewsletterSection.tsx`) — stone-50 bg section; "Stay in the Loop" heading; email input + Submit button; success message after subscribe; error state email validation
- [ ] Loading state: full-page skeleton (hero skeleton as gradient shimmer, product card skeletons in grid)
- [ ] Empty state: hero slider renders static brand intro when no slides; trending grid shows EmptyState("No Featured Products", "Check back soon for new arrivals")

### 5.3 Product Catalog — Grid View with Search & Filter
> Full product listing with multi-faceted filtering, search, sort, pagination (PRD §3.2–3.4). Filter state encoded in URL query params.

- [x] `src/app/products/page.tsx` — Server Component; parses searchParams (category, q, minPrice, maxPrice, color, size, sort, page); filters mock products with pagination; composes FilterPanel + ProductGrid + Pagination
  - [x] `generateMetadata` — dynamic title/description
- [x] `src/app/products/[slug]/page.tsx` — Server Component; fetches product by slug with colors/sizes; composes PDP
- [x] FilterPanel — built inline in ProductsPageClient: Category links, Price Range (min/max inputs), Color (hex swatches), Size; desktop: persistent left sidebar; mobile: bottom sheet
  - [x] All filter state synced to URL query params (`?category=handbags&minPrice=1000&sort=newest&page=1`)
  - [x] Active filter count badge on mobile filter button
- [x] SearchBar — built in Header component; expands inline; submits → redirects to `/products?q=<term>`
- [x] SearchResults — same catalog with `?q=` query; shows "Results for '{query}'" heading; zero-results state
- [x] SortSelect — dropdown with Popularity, Price: Low to High, Price: High to Low, Newest
- [x] ProductGrid — responsive grid built inline in ProductsPageClient: 2 cols mobile, 3 tablet, 4 desktop; renders ProductCard; gap-6
- [x] Pagination (`src/components/ui/Pagination.tsx`) — prev/next, page numbers, "Showing X-Y of Z" text; URL-based
- [x] Zero-results state: EmptyState with ShoppingBag icon
- [x] Loading state: skeleton grid (8 card placeholders)
- [ ] `src/hooks/useProductFilters.ts` — reads/writes URL searchParams; debounced filter input

### 5.4 Product Detail Page (PDP)
> Full product detail with image gallery, selectors, add to cart, related products (PRD §3.5).

- [x] ProductDetailView (built in `app/products/[slug]/ProductDetailClient.tsx`) — left/right layout: left = ImageGallery, right = product info panel; sticky info panel on scroll
  - [x] Breadcrumb: Home > Category > Product Name
  - [x] Product name (font-display text-3xl font-bold), price (with discount badge + strikethrough original price), material
  - [x] Color selector — rendered as color circles with hexCode, selected state (ring-2 ring-rose-500)
  - [x] Size selector — pill buttons, selected state (bg-accent-50 border-accent-500)
  - [x] QuantitySelector — minus/number/plus
  - [x] "Add to Cart" button — full-width, disabled if stock=0; shows loading spinner on add
  - [x] Stock indicator: "In Stock (X available)" in emerald-600 or "Out of Stock"
  - [x] SKU display, category tag link
  - [x] Product description rendered below
- [x] ImageGallery — built inline in PDP client: main image (aspect-square, object-cover, hover:scale-150 zoom); thumbnail strip; click swaps main; arrow nav buttons
- [x] RelatedProducts — same-category products (exclude current); 4-card grid; heading "You May Also Like"
- [x] Loading state: skeleton layout
- [x] Error state: not-found.tsx with EmptyState + CTA to catalog

### 5.5 Shopping Cart
> Cart with line items, quantity controls, totals, guest/user persistence (PRD §3.6).

- [ ] `src/app/cart/page.tsx` — Server Component; fetches cart via cartService based on session/user; renders CartView
- [ ] CartView (`src/components/storefront/CartView.tsx`) — list of CartItemRow components; subtotal, shipping estimate (free above threshold Rs. 3,000), discount, total (bold); "Proceed to Checkout" CTA (links to /checkout)
- [ ] CartItemRow (`src/components/storefront/CartItemRow.tsx`) — image (80x80), name, color/size, unit price, QuantitySelector with +/- buttons, line total, remove button (Trash2 icon with ConfirmDialog); image links to PDP
- [ ] Empty cart: EmptyState with ShoppingCart icon, "Your cart is empty", "Looks like you haven't added anything yet", CTA: "Start Shopping" -> /products
- [ ] Cart count badge in header: fetches cart item count; shows in rose-600 circle badge on cart icon
- [ ] `src/lib/actions/cart-actions.ts` — Server Actions: `addToCart(productId, color, size, quantity)`, `updateCartItem(itemId, quantity)`, `removeFromCart(itemId)`, `getCartSummary()`
- [ ] `src/hooks/useCart.ts` — calls cart actions; optimistic UI updates (decrement immediately, rollback on error)
- [ ] State persistence: guests = cookie/sessionId-based cart in DB; logged-in = userId-based cart; merge on login
- [ ] Toast on add: "Added to cart" with item preview + link to cart
- [ ] Stock validation: cart shows warning if quantity exceeds available stock

### 5.6 Multi-Step Checkout
> 4-step checkout with progress indicator, guest support, simulated payment (PRD §3.7).

- [ ] `src/app/checkout/page.tsx` — Checkout shell; manages step state (URL query param `?step=1-4` or client state); renders CheckoutProgress + step content
- [ ] CheckoutProgress (`src/components/storefront/CheckoutProgress.tsx`) — 4-step visual indicator: Cart Review → Shipping → Payment → Confirmation; active/completed/pending states with numbers and labels
- [ ] Step 1: CartReview (`src/components/storefront/checkout/CartReview.tsx`) — editable line items summary; can adjust quantities or remove; back to cart link; "Continue to Shipping" button
- [ ] Step 2: ShippingForm (`src/components/storefront/checkout/ShippingForm.tsx`) — fullName, phone, street, city, province, country, label fields; Zod validation (addressSchema); logged-in: saved addresses shown as selectable cards with "Add New" option; guest: full form; "Back to Cart" + "Continue to Payment"
- [ ] Step 3: PaymentForm (`src/components/storefront/checkout/PaymentForm.tsx`) — card number (auto-format with spaces every 4 digits), expiry (MM/YY auto-format), CVV, name on card; field validation; "Place Order" button (shows spinner while processing); no real gateway — validates form, marks as paid; comment: // REAL: replace with stripe.createPaymentIntent()
  - [ ] Stock check before submission: atomic transaction in processOrder
  - [ ] On submit: `checkout-service.ts` runs stock validation → creates order + items → decrements stock → clears cart → redirects to confirmation
- [ ] Step 4: OrderConfirmation (`src/components/storefront/checkout/OrderConfirmation.tsx`) — success animation; order number (copyable), item summary, shipping address, estimated delivery (3-5 business days); "Create an Account" prompt for guests; "Continue Shopping" + "View Order" buttons
- [ ] Form state persistence: localStorage stores shipping form data; back button preserves inputs; pre-fills logged-in user's name/email
- [ ] Error states: stock failure → "Some items are no longer available" with item names + "Return to Cart" button; payment failure → "Something went wrong. Please try again."
- [ ] `src/lib/actions/checkout-actions.ts` — Server Action: `submitCheckout(shippingData, paymentData)` — validates, runs atomic transaction, returns orderId
- [ ] `src/hooks/useCheckout.ts` — manages step state, form data persistence, submit handler

### 5.7 Deals & Offers Page
> Active deals with countdown timers, flash sales, bundle offers (PRD §3.8, market-research differentiator ★ ADVANCED).

- [ ] `src/app/deals/page.tsx` — Server Component; fetches active deals (where now BETWEEN startDate AND endDate AND isActive=1); renders DealsView
- [ ] DealsView (`src/components/storefront/DealsView.tsx`) — sections: Flash Sales (with CountdownTimer), Seasonal Offers (percentage/fixed discounts), Bundle Deals; each deal card shows title, description, discount badge, product images, CTA "Shop Deal"
- [ ] FlashSaleCard (`src/components/storefront/FlashSaleCard.tsx`) — prominent card with CountdownTimer, discount percentage, product image, "Shop Now" CTA; amber accent for urgency
- [ ] BundleDealCard — shows "Buy X Get Y" or bundle products; original vs discounted price comparison
- [ ] SeasonalOfferCard — percentage/fixed discount with terms (e.g., "15% off on orders above Rs. 5,000")
- [ ] Empty state: EmptyState(Gift icon), "No Active Deals", "Check back soon for exciting offers", CTA: "Browse Products"
- [ ] Loading state: deal card skeletons
- [ ] Expired deals: automatically filtered out (endDate < now); no stale deals shown
- [ ] `src/hooks/useDeals.ts` — fetches deals, exposes helpers for deal type classification

### 5.8 User Account — Profile, Orders, Addresses, Wishlist
> Full account management for registered users (PRD §3.9).

- [ ] `src/app/account/page.tsx` — Account dashboard: overview cards (recent orders count, wishlist count, saved addresses count), quick links
- [ ] Profile management (`src/app/account/profile/page.tsx` or inline) — edit name, email, phone; Zod validation; success toast on save
- [ ] OrderHistory (`src/components/storefront/account/OrderHistory.tsx`) — table: order number, date, items count, total, status badge, "View Details" link; paginated (10 per page); filterable by status
  - [ ] Empty state: Package icon, "No orders yet", CTA: "Start Shopping"
- [ ] OrderDetail (`src/components/storefront/account/OrderDetail.tsx`) — order number, status timeline (OrderStatusHistory), itemized products (image, name, color, size, qty, price), shipping address, courier info (name + tracking ID if assigned), payment status; "Return Item" button per item (links to return flow)
  - [ ] Tracking info section: courier name, tracking ID, delivery status badge
- [ ] Wishlist (`src/components/storefront/account/WishlistView.tsx`) — grid of ProductCard with filled heart (remove from wishlist); "Move to Cart" button per item
  - [ ] Empty state: Heart icon, "Your wishlist is empty", CTA: "Browse Products"
- [ ] AddressBook (`src/components/storefront/account/AddressBook.tsx`) — list of saved address cards (label, fullName, street, city, province), edit/delete buttons, set-default toggle, "Add New Address" button
  - [ ] Add/Edit address form (`src/components/storefront/account/AddressForm.tsx`) — all address fields; Zod validation; success toast
  - [ ] ConfirmDialog on address delete
  - [ ] Empty state: MapPin icon, "No saved addresses", "Add a shipping address for faster checkout"
- [ ] `src/lib/actions/account-actions.ts` — Server Actions: `updateProfile`, `updatePassword`, `addAddress`, `updateAddress`, `deleteAddress`, `setDefaultAddress`
- [ ] All pages wrapped in AccountShell (sidebar nav + auth guard)

### 5.9 Admin — Dashboard Overview
> KPI cards + interactive charts + date range picker (PRD §3.11, market-research differentiator ★ ADVANCED).

- [ ] `src/app/admin/page.tsx` — Server Component; fetches aggregated analytics data; renders DashboardView
- [ ] DashboardView (`src/components/admin/DashboardView.tsx`) — greeting + date range picker + KPI grid + charts section
- [ ] KPICard (`src/components/admin/KPICard.tsx`) — icon (lucide), metric value (large number), label, trend arrow (↑/↓) with percentage change; loading skeleton variant
  - [ ] Cards: Total Visitors, Active Users, Conversion Rate (%), Total Sales (PKR), Profit Margin (%), Return Rate (%)
- [ ] SalesTrendChart (`src/components/admin/SalesTrendChart.tsx`) — line chart (30-day revenue); SVG-based (no heavy charting library — lightweight SVG path drawing or recharts if available)
- [ ] TrafficChart (`src/components/admin/TrafficChart.tsx`) — bar chart (page views over 7/30 days)
- [ ] CategoryDistributionChart (`src/components/admin/CategoryDistributionChart.tsx`) — pie/donut chart (product count by category)
- [ ] DateRangePicker (`src/components/admin/DateRangePicker.tsx`) — start/end date inputs or predefined ranges (7d, 30d, 90d)
- [ ] Loading state: KPI card skeletons + chart placeholder shimmer
- [ ] `src/hooks/useAnalytics.ts` — fetches analytics data; accepts date range parameters

### 5.10 Admin — Product Management (CRUD)
> Full product lifecycle management with images, colors, sizes, categories (PRD §3.13).

- [ ] `src/app/admin/products/page.tsx` — Server Component; fetches paginated products; renders AdminProductsView
- [ ] AdminProductsView (`src/components/admin/AdminProductsView.tsx`) — table: Image (40x40 thumb), Name, SKU, Category, Price, Stock, Status badge (active/draft); sortable columns; search by name/SKU; filter by status/category; pagination (25 per page)
  - [ ] "Add Product" button → links to /admin/products/new
  - [ ] Row click → links to /admin/products/[id]/edit
  - [ ] Empty state: Package icon, "No products yet", "Add your first product"
- [ ] `src/app/admin/products/new/page.tsx` — renders AddProductForm
- [ ] `src/app/admin/products/[id]/edit/page.tsx` — renders EditProductForm (pre-filled)
- [ ] ProductForm (`src/components/admin/ProductForm.tsx`) — mode="create" | "edit"
  - [ ] Fields: name, description (textarea), SKU, category (dropdown from dynamic categories), price (number), discountPrice (optional, must be < price), material, stock (number), status toggle (active/draft), isNew checkbox, isTrending checkbox, tags (comma-separated input)
  - [ ] Image upload: multiple file inputs → preview thumbnails; drag-to-reorder; remove button per image; stores to `/public/products/` (dev)
  - [ ] Colors: dynamic list of color rows (name text input + hex color picker); add/remove color rows
  - [ ] Sizes: checkboxes or multi-select (Small, Medium, Large, One Size) or custom input
  - [ ] Zod validation (productFormSchema) — full field validation; discountPrice < price; at least one image required
  - [ ] Submit → creates/updates product with transaction (product + images + colors + sizes)
  - [ ] Loading spinner on submit; success toast; redirect to product list
- [ ] Delete flow: ConfirmDialog on product list → sets status to 'draft' (soft-delete) or hard delete; success toast
- [ ] `src/lib/actions/admin-product-actions.ts` — Server Actions: `createProduct(formData)`, `updateProduct(id, formData)`, `deleteProduct(id)`

### 5.11 Admin — Order Management
> Full order lifecycle with status tracking and timeline (PRD §3.12).

- [ ] `src/app/admin/orders/page.tsx` — Server Component; fetches paginated orders with filters; renders AdminOrdersView
- [ ] AdminOrdersView (`src/components/admin/AdminOrdersView.tsx`) — table: Order ID, Customer (name/email), Date, Items (count), Total, Status badge (color-coded: pending=amber, processing=sky, shipped=blue, delivered=emerald, returned=rose); sortable by date/total; filters: status dropdown, date range
  - [ ] Row click → /admin/orders/[id]
  - [ ] Empty state: FileText icon, "No orders yet"
- [ ] `src/app/admin/orders/[id]/page.tsx` — Order Detail page
- [ ] OrderDetailAdmin (`src/components/admin/OrderDetailAdmin.tsx`) — sections:
  - [ ] Order info: orderNumber, date, status badge, payment status badge
  - [ ] Customer info: name, email, phone (from order)
  - [ ] Shipping address: full address block
  - [ ] Items table: image thumb, product name, color/size, qty, unit price, total
  - [ ] Status timeline (OrderStatusHistory) — vertical list with status, date, note
  - [ ] Status update dropdown — select new status with optional note + confirmation
  - [ ] Courier assignment section (see 5.13)
  - [ ] Order totals: subtotal, shipping, discount, total
- [ ] StatusUpdateDropdown (`src/components/admin/StatusUpdateDropdown.tsx`) — dropdown with available next statuses; confirmation dialog; success toast
- [ ] `src/lib/actions/admin-order-actions.ts` — Server Actions: `updateOrderStatus(orderId, status, note)`, `getOrderDetail(orderId)`

### 5.12 Admin — Customer Management
> Customer list with order history and details (PRD §3.14).

- [ ] `src/app/admin/customers/page.tsx` — Server Component; fetches paginated customers; renders AdminCustomersView
- [ ] AdminCustomersView (`src/components/admin/AdminCustomersView.tsx`) — table: Name, Email, Phone, Orders (count), Total Spent, Join Date; search by name/email; pagination (25 per page)
  - [ ] Row click → /admin/customers/[id]
  - [ ] Empty state: Users icon, "No registered customers yet"
- [ ] `src/app/admin/customers/[id]/page.tsx` — Customer detail
- [ ] CustomerDetailAdmin (`src/components/admin/CustomerDetailAdmin.tsx`) — customer info card (name, email, phone, joined date); order history table (recent orders); saved addresses list; total spent summary

### 5.13 Admin — Courier / Tracking Integration
> Assign courier and tracking ID to orders (PRD §3.17, market-research differentiator ★ ADVANCED).

- [ ] CourierAssignmentForm (`src/components/admin/CourierAssignmentForm.tsx`) — dropdown: TCS, Leopards, Trax, Call Couriers, Other; tracking ID text input; Submit button; Shows current assignment if exists (with edit option)
- [ ] Embedded in OrderDetailAdmin page (5.11) — shown when order status >= 'processing'
- [ ] Customer-facing tracking info on account order detail page (5.8) — shows courier name, tracking ID, courier status badge
- [ ] `src/lib/actions/admin-courier-actions.ts` — Server Action: `assignCourier(orderId, courierName, trackingId)`, `updateCourierStatus(orderId, status)`

### 5.14 Admin — Returns Management
> Return requests workflow with approve/reject/refund (PRD §3.16, market-research differentiator ★ ADVANCED).

- [ ] `src/app/admin/returns/page.tsx` — Server Component; fetches return requests with filters; renders AdminReturnsView
- [ ] AdminReturnsView (`src/components/admin/AdminReturnsView.tsx`) — table: Return ID, Order ID, Customer, Product, Reason, Status badge (requested=amber, approved=sky, rejected=rose, refunded=emerald), Date; filter by status
  - [ ] Action buttons per row: Approve / Reject (with reason input modal)
  - [ ] Empty state: RotateCcw icon, "No return requests"
- [ ] ReturnRequestDetail (inline modal) — shows full details: order info, product, customer, reason, admin note, refund amount
- [ ] Customer-facing return submission (on order detail page, §5.8) — reason dropdown (Defective, Wrong item, Size issue, Not as described, Other), submit button → creates ReturnRequest
- [ ] `src/lib/actions/admin-return-actions.ts` — Server Actions: `processReturnApproval(returnId, adminNote)`, `processReturnRejection(returnId, adminNote)`, `processRefund(returnId, refundAmount)`
- [ ] `src/lib/actions/return-actions.ts` — `submitReturnRequest(orderItemId, reason)`

### 5.15 Admin — Analytics Dashboard
> Advanced analytics with charts and export (PRD §3.15, market-research differentiator ★ ADVANCED).

- [ ] `src/app/admin/analytics/page.tsx` — renders AnalyticsView
- [ ] AnalyticsView (`src/components/admin/AnalyticsView.tsx`) — tabbed or sectioned layout:
  - [ ] Traffic Trends — line chart with 7/30/90 day toggle; shows page views over time
  - [ ] Sales Trends — revenue chart over time
  - [ ] Popular Products — top 10 table (rank, product name, units sold, revenue)
  - [ ] Conversion Funnel — funnel visualization: Visitors → Cart → Checkout → Purchase (with counts and % drop-off at each step)
  - [ ] Export CSV button — downloads current view as CSV via server action
- [ ] ConversionFunnel (`src/components/admin/ConversionFunnel.tsx`) — horizontal bars or step-funnel visual with percentages
- [ ] TopProductsTable (`src/components/admin/TopProductsTable.tsx`) — ranked table with product name, image thumb, units sold, total revenue
- [ ] `src/lib/actions/admin-analytics-actions.ts` — Server Actions: `getTrafficData(days)`, `getSalesData(days)`, `getPopularProducts()`, `getConversionFunnel()`, `exportAnalyticsCSV(type, days)`
- [ ] Loading state: chart skeletons (grey shimmer in chart shapes)
- [ ] Empty state (no data): "Not enough data yet. Check back after some orders."

### 5.16 Admin — Category Management (CRUD)
> Full category CRUD with parent/child hierarchy support. Route: /admin/categories.

- [ ] `src/app/admin/categories/page.tsx` — Server Component; fetches all categories (tree structure); renders AdminCategoriesView
- [ ] AdminCategoriesView (`src/components/admin/AdminCategoriesView.tsx`) — table: Name, Slug, Parent Category, Products (count), Sort Order; sortable columns; expandable tree rows for parent/child hierarchy; "Add Category" button
  - [ ] Row click → opens inline edit or links to edit form
  - [ ] Empty state: FolderTree icon, "No categories yet", "Add your first category"
- [ ] CategoryForm (`src/components/admin/CategoryForm.tsx`) — name, slug (auto-generated from name with slugify, editable), description (textarea), parent category dropdown (only shows top-level as options), image (file upload), sortOrder (number input); Zod validation (categorySchema — name required, slug required unique)
  - [ ] Create mode: title "Add Category", submit → createCategory, toast, redirect to list
  - [ ] Edit mode: pre-filled from existing category, title "Edit Category", submit → updateCategory, toast
- [ ] Delete flow: ConfirmDialog on category list — "Delete [name]? Products in this category will be uncategorized."; hard delete if no products attached, else warn
- [ ] Loading state: table skeleton rows
- [ ] `src/lib/actions/admin-category-actions.ts` — Server Actions: `createCategory(input)`, `updateCategory(id, input)`, `deleteCategory(id)`

### 5.17 Admin — Deal Management (CRUD)
> Full deal lifecycle (PRD §3.8 extension for admin management).

- [ ] `src/app/admin/deals/page.tsx` — table of deals: title, type badge, discount, dates, status active/expired toggle
- [ ] DealForm (`src/components/admin/DealForm.tsx`) — title, description, type radio (percentage/fixed/bundle/flash_sale), discountValue, minPurchase, startDate (date picker), endDate (date picker), isActive toggle, image upload; product association (multi-select products for the deal)
  - [ ] Validation: endDate > startDate, discountValue > 0
- [ ] Delete with ConfirmDialog
- [ ] `src/lib/actions/admin-deal-actions.ts` — Server Actions: `createDeal`, `updateDeal`, `deleteDeal`

### 5.18 Admin — Newsletter Subscribers View
> View and manage newsletter subscriptions. Route: /admin/newsletter.

- [ ] `src/app/admin/newsletter/page.tsx` — Server Component; fetches paginated newsletter subscribers; renders NewsletterView
- [ ] NewsletterView (`src/components/admin/NewsletterView.tsx`) — table: Email, Subscribed Date, Status (active/inactive); search/filter by email; pagination (25 per page)
  - [ ] Status toggle per subscriber (active ↔ inactive via `updateSubscriberStatus`)
  - [ ] Bulk export button (copies emails to CSV)
  - [ ] Empty state: Mail icon, "No subscribers yet", "Newsletter signups will appear here"
- [ ] Loading state: table skeleton rows
- [ ] `src/lib/actions/admin-newsletter-actions.ts` — `getSubscribers(filters)`, `updateSubscriberStatus(id, isActive)`, `exportEmailsCSV()`

### 5.19 Seed Data Script
> Populate database with initial categories, admin user, sample products, and a sample deal.

- [ ] `scripts/seed.ts` — creates:
  - [ ] 8 categories: Handbags, Tote Bags, Clutches, Shoulder Bags, Crossbody Bags, Backpacks, Sling Bags, Wallet/Accessories
  - [ ] 1 admin user: admin@orzu.com / Admin123!
  - [ ] 2-3 sample products per category with placeholder image paths and realistic pricing (PKR 1,500–8,000)
  - [ ] 1 sample flash sale deal (active, 7-day window, 15% off)
  - [ ] 1 sample newsletter subscriber
  - [ ] Runs via `npx tsx scripts/seed.ts`
  - [ ] Idempotent (skips if admin already exists)

---

## Phase 6: Integration & Quality
> Wire everything together and verify completeness.

### 6.1 Wiring
- [ ] Connect all server components to their service/repository data fetching
- [ ] Verify all Server Actions are imported and called from the correct pages
- [ ] Confirm all navigation links use `next/link` with correct hrefs
- [ ] Ensure middleware protects all `/admin/*` routes
- [ ] Verify `api/auth/[...nextauth]` route handler is registered
- [ ] Test full guest checkout flow from homepage → catalog → PDP → cart → checkout steps → confirmation
- [ ] Test full admin flow: login → dashboard → products → add product → orders → assign courier
- [ ] Test cart merge: add items as guest → login → items persist in cart

### 6.2 Quality Gate
- [ ] All buttons/links have working handlers (no dead href="#" or empty onClick)
- [ ] Responsive check at 320px, 768px, 1024px, 1280px (mentally verify each page)
- [ ] Loading state visible for every async operation (skeletons for server components, spinners for actions)
- [ ] Empty state present for every list/table with matching icon + CTA
- [ ] Form validation fires before submit; submit button disabled while pending
- [ ] All toast notifications show correct variant (success=emerald, error=rose, info=sky)
- [ ] All product images use next/image with lazy loading and blur placeholder
- [ ] Check all FilterPanel interactions: filter → URL updates → server re-fetches → page re-renders
- [ ] Verify Out of Stock products show disabled Add to Cart with "Out of Stock" label
- [ ] Verify expired deals are not shown on /deals or homepage
- [ ] Verify atomic stock decrement: two simultaneous purchases of last unit → only one succeeds
- [ ] Verify order status timeline shows all transitions with dates
- [ ] Verify return request flow: customer creates → admin sees → admin approves → status updates

### 6.3 Accessibility Check
- [ ] All icon-only buttons have aria-label
- [ ] All form inputs have associated labels
- [ ] Focus ring visible on all interactive elements (focus-visible:ring-2 ring-rose-500/40)
- [ ] Color contrast meets WCAG AA (check rose-600 on white, stone-700 on stone-50)
- [ ] Keyboard navigable: Tab order follows visual order, Enter/Space activates buttons
- [ ] Skip-to-content link on storefront pages
- [ ] prefers-reduced-motion: all animations become instant

---

## Task Count & Summary

**Total tasks**: ~195 (all phases including sub-tasks)
**Phase 1 (Foundation)**: ~12 tasks — scaffold, config, deps, folders
**Phase 2 (Data Layer)**: ~75 tasks — types, schema, repositories, services, validations
**Phase 3 (Design System)**: ~22 tasks — Button, Input, Card, Modal, Toast, Badge, EmptyState, etc.
**Phase 4 (Layout & Routing)**: ~22 tasks — header, footer, sidebar, route stubs
**Phase 5 (Features)**: ~55 tasks — all PRD features, table-stakes, advanced features
**Phase 6 (Integration & Quality)**: ~14 tasks — wiring, quality gate, a11y

**Entities with full CRUD**: User (account), Category, Product, Address, Order (admin status mgmt), WishlistItem, ReturnRequest, CourierAssignment, Deal, NewsletterSubscriber
**Read-only entities**: OrderStatusHistory (system-managed), PageVisit (system-managed)
**Advanced features (★)**: Multi-step checkout with saved progress, Deals with countdown timers, Analytics dashboard with charts, Courier/tracking integration, Returns management with RMA workflow
**Deferred to v2** (per PRD §8): Social login, Payment gateway integration, Abandoned cart email recovery, Mobile native app, Multi-language, Multi-currency, Product reviews, AI recommendations, Inventory alerts, CSV import/export, Blog/CMS
