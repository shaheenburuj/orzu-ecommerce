# ORZU — Premium Ladies Bags E-Commerce

A premium direct-to-consumer e-commerce platform for ladies bags — handbags, totes, clutches, shoulder bags, crossbody bags, backpacks, sling bags, and wallets/accessories. Combines an editorial-quality storefront with a powerful admin dashboard for managing products, orders, customers, analytics, returns, and courier tracking.

Built with **Next.js 15 App Router**, **React 19**, **Drizzle ORM**, **libSQL (SQLite)**, and **Tailwind CSS v3.4**.

## Features

### Storefront — Customer-Facing
- **Homepage** — Hero section with brand messaging, "Our Story" introduction, trending products grid, and newsletter signup form
- **Product Catalog** — Responsive grid with 12 mock products across 8 categories; search by keyword, filter by category/price/color/size, sort by popularity/price/newest; paginated with URL-encoded filter state
- **Product Detail Page (PDP)** — Image gallery, color swatches, size selector, quantity picker, "Add to Cart" with stock validation, related products, and SKU/breadcrumb display
- **Shopping Cart** — Editable line items with quantity controls, per-item totals, order summary (subtotal/shipping/total), "Clear Cart" with empty state and "Start Shopping" fallback
- **Multi-Step Checkout** — 4-step flow: Cart Review → Shipping Form → Payment (simulated gateway) → Order Confirmation; guest checkout supported
- **Deals & Offers Page** — Flash sales, percentage/fixed/bundle discounts with type badges and toggle activation
- **User Account** — Dashboard with stats, order history with detail views, wishlist management, address book with add/edit/delete, profile editing
- **Authentication** — NextAuth.js with Credentials provider (email+password), bcrypt password hashing, login/register pages with Zod validation, JWT sessions
- **Responsive Design** — Mobile-first layouts, hamburger menu on mobile, mega-menu on desktop, touch-friendly tap targets (≥44px), smooth page transitions

### Admin Dashboard
- **Dashboard Overview** — KPI cards (Total Sales, Orders, Products, Customers, Conversion Rate, Return Rate), placeholder chart sections, quick stats
- **Order Management** — Full table with search/filter by status/date, order detail page with customer info, itemized products, status timeline, payment details, shipping address, courier assignment, and status update workflow
- **Product Management** — Table with search, Add Product form (name, SKU, category, pricing, stock, colors, sizes, images), Edit form, delete with confirmation dialog
- **Customer Management** — Table with search, customer detail page with order history and saved addresses
- **Analytics** — KPI cards with date range toggle (7/30/90 days), conversion funnel visualization, popular products ranking table, traffic and sales chart placeholders
- **Returns Management** — Table of return requests with approve/reject workflow, summary cards, rejection reason modal
- **Deal Management** — Table with active/inactive toggle, New Deal form (type, discount, dates, status), summary cards
- **Category Management** — Route available for category CRUD
- **Newsletter Subscribers** — Route available for managing newsletter subscriptions
- **Protected Routes** — Middleware enforces authentication for `/account/*` and admin role for `/admin/*`

### Data Layer
- **Database Schema** — 17 tables: users, categories, products, productImages, productColors, productSizes, addresses, carts, cartItems, orders, orderItems, orderStatusHistory, wishlistItems, returnRequests, courierAssignments, deals, dealProducts, newsletterSubscribers, pageVisits
- **Repository Pattern** — Full repository layer for every entity (User, Category, Product, Order, Address, Cart, Wishlist, Return, Courier, Deal, Newsletter, PageVisit)
- **Service Layer** — Business logic services for auth, product, cart, checkout, order, return, courier, deal, analytics, wishlist, and newsletter operations
- **Server Actions** — Mutations for cart, auth, orders, and products with Zod validation and cache revalidation
- **Zod Schemas** — Complete validation schemas for login, register, products, categories, addresses, checkout, deals, returns, courier, profile, newsletter, search params, and pagination
- **Seed Script** — Ready for populating initial data (8 categories, admin user, sample products, sample deal)

## Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 15** (App Router) | React framework with SSR, ISR, and Server Components |
| **React 19** | UI library |
| **TypeScript 5.8** (strict mode) | Type safety |
| **Drizzle ORM 0.40** | Type-safe SQL query builder |
| **@libsql/client 0.15** | SQLite-compatible database driver (local SQLite dev, Turso HTTP in prod) |
| **Tailwind CSS v3.4** | Utility-first styling |
| **NextAuth.js v5** | Authentication (Credentials provider, JWT sessions) |
| **bcryptjs** | Password hashing |
| **Zod 4** | Schema validation |
| **lucide-react** | Icon library |
| **sonner** | Toast notifications |
| **Playwright** | End-to-end browser testing |
| **Vitest** | Unit/component testing |

## Prerequisites

- **Node.js 18+** (recommended: Node.js 20 LTS)
- **npm 9+** (comes with Node.js)
- No database server required — uses local SQLite file

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Database Setup

The database is automatically initialized on first request. The local SQLite file is stored at `data/app.db`.

To push the schema explicitly:
```bash
npm run db:push
```

### Seed Data

Populate the database with initial categories, admin user, and sample products:
```bash
npx tsx scripts/seed.ts
```

**Default admin credentials:**
- Email: `admin@orzu.com`
- Password: `Admin123!`

### Production Database (Turso)

For production deployment, set these environment variables:
```
TURSO_DATABASE_URL=libsql://<project>-<org>.turso.io
TURSO_AUTH_TOKEN=<your_auth_token>
```

The same schema and code work with zero changes — only the connection URL differs.

## Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
├── app/                          # Next.js App Router pages
│   ├── account/                  # User account pages (orders, wishlist, addresses, profile)
│   │   ├── addresses/            # Address book management
│   │   ├── orders/               # Order history & detail
│   │   ├── profile/              # Profile editing
│   │   └── wishlist/             # Wishlist management
│   ├── admin/                    # Admin dashboard pages
│   │   ├── analytics/            # Analytics & charts
│   │   ├── customers/            # Customer management
│   │   ├── deals/                # Deal & promotion management
│   │   ├── orders/               # Order management & detail
│   │   ├── products/             # Product CRUD (list, new, edit)
│   │   └── returns/              # Returns management
│   ├── api/auth/                 # NextAuth route handlers
│   ├── auth/                     # Login & register pages
│   ├── cart/                     # Shopping cart
│   ├── checkout/                 # Multi-step checkout
│   ├── deals/                    # Deals & offers page
│   └── products/                 # Catalog & product detail
├── components/                   # React components
│   ├── admin/                    # Admin-specific: DataTable, KPICard, charts
│   ├── storefront/               # Customer-facing: Header, Footer, ProductCard, mock data
│   └── ui/                       # Design system primitives: Button, Input, Card, Modal, etc.
├── hooks/                        # Custom React hooks (useCart, useWishlist, useDebounce)
├── lib/                          # Core application library
│   ├── actions/                  # Server Actions (cart, auth, order, product)
│   ├── repositories/             # Repository pattern (data access layer)
│   ├── auth.ts                   # NextAuth configuration
│   ├── db.ts                     # Drizzle client (Turso/local fallback)
│   ├── design-tokens.ts          # Design constants from design brief
│   ├── schema.ts                 # Drizzle table definitions
│   ├── types.ts                  # Shared TypeScript enums & interfaces
│   ├── utils.ts                  # Helpers (formatPrice, cn, slugify, etc.)
│   └── validations.ts            # Zod schemas for all form/API inputs
├── services/                     # Business logic layer (auth, product, cart, checkout, etc.)
├── types/                        # TypeScript declarations (next-auth type augmentation)
├── middleware.ts                 # Route protection (Edge Runtime compatible)
├── e2e/                          # Playwright end-to-end test (runtime smoke test)
├── tests/                        # Vitest configuration
├── data/                         # Local SQLite database (gitignored)
├── drizzle.config.ts             # Drizzle Kit configuration
├── next.config.mjs               # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
└── tsconfig.json                 # TypeScript configuration (strict mode, path aliases)
```

## Development Notes

### Architecture Patterns
- **Server Components** for data fetching; **Client Components** (`'use client'`) for interactivity
- **Repository pattern** — all database access goes through repository classes in `lib/repositories/`
- **Service layer** — business logic encapsulated in `services/`, called by both Server Components and Server Actions
- **Server Actions** — form mutations with Zod validation, return `ServerActionResponse<T>`
- **URL-based filter state** — catalog filters encoded in URL query params for shareability and back-button support

### Data Flow
- **Storefront** currently uses mock data (`components/storefront/mock-data.ts`) for rapid development
- **Admin** pages use inline mock data with interactive state management
- To connect to real data: replace mock data imports with service calls
- The full repository layer, services, and server actions are ready for production wiring

### Authentication
- NextAuth.js v5 with Credentials provider
- JWT-based sessions (no database sessions)
- Middleware checks cookies for Edge-compactible route protection
- Admin users share `auth_users` table with `role: 'admin'` — no separate auth system

### Local Development
- **Database**: Local SQLite file at `data/app.db` — zero setup required
- **Mock data**: 12 products across 8 categories with realistic pricing (PKR 1,200–8,500)
- **Admin login**: `admin@orzu.com` / `Admin123!` (after running seed script)

### Edge Cases Handled
- Empty states for all lists with matching icons and CTAs
- Loading states with skeleton placeholders
- Out of stock products show disabled "Add to Cart" button
- Form validation before submit with inline error messages
- Responsive layouts across mobile, tablet, and desktop breakpoints
- Accessible: aria-labels on icon buttons, focus-visible rings, semantic HTML
- Reduced motion respected for users with vestibular disorders

### Testing
```bash
# Unit tests
npm test

# E2E browser tests (requires dev server running)
npx playwright test

# Type checking
npm run typecheck
```

### Deferred to v2 (per PRD §8)
- Social login (Google/Facebook)
- Real payment gateway integration (Stripe/JazzCash/Easypay)
- Abandoned cart email recovery
- Multi-language / i18n support
- Multi-currency pricing
- Product reviews & ratings
- AI-powered recommendations
- CSV product import/export
- Blog / content CMS

---

Built with ❤️ using Next.js 15, Drizzle ORM, libSQL, and Tailwind CSS.
