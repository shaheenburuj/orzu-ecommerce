# ORZU - Ladies Bags E-Commerce — Product Requirements Document

## 1. Purpose & Summary
ORZU is a premium direct-to-consumer e-commerce platform for ladies bags — handbags, totes, clutches, shoulder bags, crossbody bags, backpacks, sling bags, and wallets/accessories. It combines an editorial-quality storefront with a powerful admin dashboard, enabling the brand to manage products, orders, customers, analytics, returns, and courier tracking from a single system. The goal is to create a luxury digital brand experience that drives conversions while giving the operations team full control.

## 2. Target Users
- **Primary: Female fashion-conscious shoppers** aged 18–55, primarily in South Asia and the Middle East, who value quality, trend-forward design, and a premium online shopping experience. They browse on mobile and desktop, expect fast load times, and want clear product details before purchase.
- **Secondary: ORZU operations/admin team** — the store managers, customer service staff, and business analysts who manage inventory, fulfill orders, handle returns, and monitor business performance.

## 3. Core Features

### Storefront — Customer-Facing Features

1. **Homepage with Hero Slider** — Auto-rotating carousel showcasing featured/top-selling bags with CTAs. Includes trending collections section, brand story excerpt, and newsletter signup form. Accepts: CMS-managed slides (image, headline, CTA link). Handles: graceful degradation if no slides exist (static brand intro instead).

2. **Product Catalog — Grid/List View** — Displays all products as a responsive grid with product image, name, price, and badges (New / Sale / Trending). Handles: empty catalog state ("Shop coming soon — be the first to know"), zero-results state with suggested categories, pagination (20 per page).

3. **Product Categories** — 8 main categories: Handbags, Tote Bags, Clutches, Shoulder Bags, Crossbody Bags, Backpacks, Sling Bags, Wallet/Accessories. Each category has a dedicated landing page showing its products. Subcategories and tags for finer grouping.

4. **Search & Filter** — Full-text search by product name and description. Search uses SQLite `LIKE` (case-insensitive via COLLATE NOCASE) on name and description fields — sufficient for v1 catalog sizes (< 500 products). Multi-faceted filtering: category, price range (min/max), color, size, material. Sorting: popularity (by order count), price (asc/desc), newest. Active filter tags shown with remove button with inline remove (X). Filter state encoded in URL query params (`?category=handbags&minPrice=1000&sort=newest`) so results are shareable and bookmarks work. Page re-fetches from server on filter change — no WebSocket, no client-side DB. Pagination: 20 items per page with page number + total count shown.

5. **Product Detail Page (PDP)** — Large image gallery with thumbnail strip. Zoom on hover (CSS transform). Price display with discount badge if applicable. Size, color, and material selectors. Quantity selector. "Add to Cart" button (disabled if out of stock with "Notify Me" option). Related products section at bottom. SKU and category breadcrumb.

6. **Shopping Cart** — Accessible via header icon with item count badge. Shows line items with image, name, size/color, unit price, quantity (+/- buttons, remove). Subtotal, shipping estimate (free threshold messaging), total. "Proceed to Checkout" CTA. Empty cart state: icon + message + "Start Shopping" button linking to catalog. Persisted via cookies/localStorage for guests, database for logged-in users.

7. **Multi-Step Checkout** — 4-step flow with progress indicator: (1) Cart Review — editable line items summary, (2) Shipping — name, address, phone, city, province, country form with validation, (3) Payment — card details (integrated via simulated gateway for MVP), (4) Order Confirmation — order number, item summary, shipping address, estimated delivery date. Guest checkout allowed — post-purchase account creation prompt. Back button preserves entered data.

8. **Deals & Offers Page** — Dedicated page showing all discounts. Sections: Seasonal Offers (percentage or fixed discounts), Bundle Deals (buy X get Y), Flash Sales with countdown timers (hours:minutes:seconds). Automatically expires expired deals. Empty state if no active deals.

9. **User Account** — Registration (name, email, phone, password) and login. Profile management. Order history — list of past orders with status, total, date, and "View Details" links. Saved addresses — add, edit, delete addresses. Wishlist — add/remove items, move to cart. Empty states for each section.

10. **Responsive Design** — Mobile-first layout. Hamburger menu on mobile, mega-menu on desktop. Touch-friendly tap targets (≥44px). Smooth page transitions. Optimized images with lazy loading.

### Admin Dashboard Features

11. **Dashboard Overview** — Key metrics cards: Total Visitors (traffic), Active Users, Conversion Rate (%), Total Sales (PKR/USD), Profit Margin (%), Return Rate (%). Interactive charts: line chart for sales trend (30-day), bar chart for traffic, pie chart for category distribution. Date range picker.

12. **Order Management** — Table of all orders with columns: Order ID, Customer, Date, Items (count), Total, Status (pending/processing/shipped/delivered/returned). Row click → order detail page with customer info, itemized products, shipping address, payment status, timeline of status changes. Status update dropdown with confirmation. Filters by status and date range.

13. **Product Management** — Table of all products with columns: Image, Name, SKU, Category, Price, Stock, Status (active/draft). Add Product form: name, description, SKU, price, discount price, category, subcategory, colors (multi-select), sizes (multi-select), material, stock quantity, images (multiple upload), status toggle. Edit/delete with confirmation dialog.

14. **Customer Management** — Table of registered customers: Name, Email, Phone, Orders (count), Total Spent, Join Date. Row click → customer detail: order history, saved addresses. Search by name/email.

15. **Analytics** — Traffic trends chart (line, 7/30/90 day). Sales trends (revenue over time). Popular products ranking (top 10 by units sold). Conversion funnel (visitors → cart → checkout → purchase). Export to CSV.

16. **Returns Management** — Table of return requests: Return ID, Order ID, Customer, Product, Reason, Status (requested/approved/rejected/refunded), Date. Approve/reject buttons with reason input. Refund status tracking.

17. **Courier / Tracking Integration** — Order detail: assign courier (TCS, Leopards, Trax, Call Couriers) and enter tracking ID field. Customer account: order detail shows courier name, tracking ID, and status. Admin: courier assignment form with dropdown + tracking input.

## 4. Data Model

### User (auth_users)
- id: uuid (PK, default gen_random_uuid())
- name: text (required)
- email: text (required, unique)
- phone: text (nullable)
- passwordHash: text (required)
- role: text (default 'customer', enum: 'customer' | 'admin')
- createdAt: timestamp (default now())
- updatedAt: timestamp (default now())

### Category
- id: uuid (PK)
- name: text (required)
- slug: text (required, unique)
- description: text (nullable)
- parentId: uuid (nullable, FK → Category.id)
- image: text (nullable)
- sortOrder: integer (default 0)
- createdAt: timestamp

### Product
- id: uuid (PK)
- name: text (required)
- slug: text (required, unique)
- description: text (required)
- sku: text (required, unique)
- categoryId: uuid (FK → Category.id)
- price: real (required, > 0)
- discountPrice: real (nullable, < price)
- material: text (nullable)
- stock: integer (default 0)
- status: text (default 'active', enum: 'active' | 'draft')
- isNew: integer (boolean, default 0)
- isTrending: integer (boolean, default 0)
- tags: text (nullable, comma-separated)
- createdAt: timestamp
- updatedAt: timestamp

### ProductImage
- id: uuid (PK)
- productId: uuid (FK → Product.id, onDelete cascade)
- url: text (required)
- alt: text (nullable)
- sortOrder: integer (default 0)

### ProductColor
- id: uuid (PK)
- productId: uuid (FK → Product.id, onDelete cascade)
- name: text (required)
- hexCode: text (required)

### ProductSize
- id: uuid (PK)
- productId: uuid (FK → Product.id, onDelete cascade)
- name: text (required) — e.g. "Small", "Medium", "Large", "One Size"

### Address
- id: uuid (PK)
- userId: uuid (FK → auth_users.id, onDelete cascade)
- label: text (nullable) — e.g. "Home", "Office"
- fullName: text (required)
- phone: text (required)
- street: text (required)
- city: text (required)
- province: text (required)
- country: text (default 'Pakistan')
- isDefault: integer (boolean, default 0)
- createdAt: timestamp

### Cart
- id: uuid (PK)
- userId: uuid (nullable, FK → auth_users.id)
- sessionId: text (nullable) — for guests
- createdAt: timestamp
- updatedAt: timestamp

### CartItem
- id: uuid (PK)
- cartId: uuid (FK → Cart.id, onDelete cascade)
- productId: uuid (FK → Product.id)
- color: text (nullable)
- size: text (nullable)
- quantity: integer (default 1, ≥ 1)
- createdAt: timestamp

### Order
- id: uuid (PK)
- orderNumber: text (unique, auto-generated — "ORZU-{timestamp}-{random3}")
- userId: uuid (nullable, FK → auth_users.id) — null for guest
- email: text (required)
- status: text (default 'pending', enum: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned')
- subtotal: real (required)
- shippingCost: real (default 0)
- discount: real (default 0)
- total: real (required)
- paymentMethod: text (nullable)
- paymentStatus: text (default 'unpaid', enum: 'unpaid' | 'paid' | 'refunded')
- shippingAddressId: uuid (FK → Address.id)
- coupon: text (nullable)
- notes: text (nullable)
- createdAt: timestamp
- updatedAt: timestamp

### OrderItem
- id: uuid (PK)
- orderId: uuid (FK → Order.id, onDelete cascade)
- productId: uuid (FK → Product.id)
- productName: text (required) — snapshot at time of order
- productImage: text (nullable)
- color: text (nullable)
- size: text (nullable)
- quantity: integer (required)
- unitPrice: real (required)
- totalPrice: real (required)

### OrderStatusHistory
- id: uuid (PK)
- orderId: uuid (FK → Order.id, onDelete cascade)
- status: text (required)
- note: text (nullable)
- createdBy: uuid (nullable, FK → auth_users.id)
- createdAt: timestamp (default now())

### WishlistItem
- id: uuid (PK)
- userId: uuid (FK → auth_users.id, onDelete cascade)
- productId: uuid (FK → Product.id)
- createdAt: timestamp
- UNIQUE(userId, productId)

### ReturnRequest
- id: uuid (PK)
- orderId: uuid (FK → Order.id)
- orderItemId: uuid (FK → OrderItem.id)
- userId: uuid (FK → auth_users.id)
- reason: text (required)
- status: text (default 'requested', enum: 'requested' | 'approved' | 'rejected' | 'refunded')
- adminNote: text (nullable)
- refundAmount: real (nullable)
- createdAt: timestamp
- updatedAt: timestamp

### CourierAssignment
- id: uuid (PK)
- orderId: uuid (FK → Order.id, unique)
- courierName: text (required) — enum: 'TCS' | 'Leopards' | 'Trax' | 'Call Couriers' | 'Other'
- trackingId: text (required)
- status: text (default 'booked', enum: 'booked' | 'picked_up' | 'in_transit' | 'delivered' | 'failed')
- createdAt: timestamp
- updatedAt: timestamp

### Deal
- id: uuid (PK)
- title: text (required)
- description: text (nullable)
- type: text (required, enum: 'percentage' | 'fixed' | 'bundle' | 'flash_sale')
- discountValue: real (required — percentage number or fixed amount)
- minPurchase: real (nullable)
- startDate: timestamp (required)
- endDate: timestamp (required)
- isActive: integer (boolean, default 1)
- image: text (nullable)
- createdAt: timestamp

### DealProduct
- id: uuid (PK)
- dealId: uuid (FK → Deal.id, onDelete cascade)
- productId: uuid (FK → Product.id)
- UNIQUE(dealId, productId)

### NewsletterSubscriber
- id: uuid (PK)
- email: text (required, unique)
- subscribedAt: timestamp (default now())
- isActive: integer (boolean, default 1)

### PageVisit (analytics)
- id: uuid (PK)
- path: text (required)
- sessionId: text (required)
- userId: uuid (nullable)
- timestamp: timestamp (default now())

## 5. User Flows

### Flow: Browse and Purchase (Guest)
1. User lands on homepage → sees hero slider and featured products
2. Clicks on a product → navigates to PDP
3. Selects color, size, quantity → clicks "Add to Cart"
4. Toast notification: "Added to cart" with cart preview
5. Continues browsing or clicks cart icon
6. Cart page shows items; user clicks "Proceed to Checkout"
7. Checkout Step 1 (Review): user confirms items
8. Checkout Step 2 (Shipping): user fills shipping form; validates all fields required
9. Checkout Step 3 (Payment): user enters card details; simulated processing
10. Checkout Step 4 (Confirmation): order number shown; email confirmation prompt
11. Post-purchase prompt: "Create an account to track your order"

### Flow: Browse and Purchase (Logged-In User)
1. Same as guest flow through cart
2. Checkout Step 2: address auto-filled from saved addresses; user selects or adds new
3. Wishlist accessible from header; product cards show heart icon for add/remove

### Flow: Admin — Product Management
1. Admin logs in → redirected to /admin/dashboard
2. Navigates to /admin/products → table of all products
3. Clicks "Add Product" → form with name, SKU, category, price, description, etc.
4. Uploads images → preview shown; drag-to-reorder
5. Clicks "Save" → validation check; on success → product appears in table
6. Clicks product row → edit form pre-populated with current values
7. Clicks delete → confirmation dialog → product soft-deleted or status set to draft

### Flow: Admin — Order Fulfillment
1. Admin sees new order notification on dashboard
2. Clicks /admin/orders → table sorted by newest first
3. Clicks order → detail page with customer info and items
4. Updates status from "pending" → "processing" → assigns courier
5. Enters courier name + tracking ID → courier assignment saved
6. Status updates → customer sees updated tracking in their account

### Flow: Customer — Return Request
1. Customer goes to /account/orders → finds order
2. Clicks "Return" on an item → form with reason dropdown
3. Submits → admin sees new return request
4. Admin approves/rejects → status updates
5. Customer sees updated status in their account

## 6. UI/UX

### Page/Screen Inventory

**Storefront (public):**
- `/` — Homepage (hero slider, featured collections, brand story, newsletter)
- `/products` — Catalog (grid/list, filters, search, sort)
- `/products?category=handbags` — Category filtered view
- `/products/search?q=...` — Search results
- `/products/[slug]` — Product Detail Page
- `/cart` — Shopping Cart
- `/checkout` — Multi-step checkout (steps via URL params or client state)
- `/deals` — Deals & Offers page
- `/account/login` — Login page
- `/account/register` — Registration page
- `/account` — User account dashboard (orders, addresses, wishlist)
- `/account/orders` — Order history
- `/account/orders/[id]` — Order detail (with tracking info if shipped)
- `/account/wishlist` — Wishlist
- `/account/addresses` — Saved addresses

**Admin (protected):**
- `/admin/login` — Admin login (separate or shared)
- `/admin` — Dashboard overview with KPI cards + charts
- `/admin/orders` — Order management table
- `/admin/orders/[id]` — Order detail + courier assignment
- `/admin/products` — Product management table
- `/admin/products/new` — Add product form
- `/admin/products/[id]/edit` — Edit product form
- `/admin/customers` — Customer management table
- `/admin/customers/[id]` — Customer detail
- `/admin/analytics` — Analytics with charts
- `/admin/returns` — Returns management
- `/admin/deals` — Deal management

### Navigation Structure
- **Storefront header** (sticky): Logo (links to /) | Categories dropdown/mega-menu — **dynamically generated from Category table** (only parent categories shown in header; subcategories appear on hover) | Search (expandable input bar) | Wishlist heart icon | Cart icon (with item count badge) | Account/Login dropdown
- **Storefront footer**: Category links (hardcoded references to the 8 top-level categories), Customer Service links (Returns FAQ, Shipping Info, About Us placeholder), Newsletter signup form with email input + submit, Social media icons (placeholder)
- **Admin sidebar** (collapsible, persistent on desktop, slide-in on mobile): Dashboard, Orders, Products, Customers, Analytics, Returns, Deals — with active route highlighting

### Key Interactive Components
- **Product Card**: Image (with hover zoom), badge, name, price, wishlist heart icon-outline
- **Filter Panel**: Expandable sections (Category, Price Range, Color swatches, Size, Material), Apply/Reset buttons, active filter tag chips
- **Image Gallery**: Main image + thumbnail strip; click thumbnail → swap main; hover zoom on main
- **Quantity Selector**: – / number / + buttons
- **Toast Notifications**: Top-right slide-in for cart adds, errors, success messages
- **Countdown Timer**: Days:Hours:Minutes:Seconds for flash sales
- **KPI Cards**: Icon, metric value, label, trend arrow (↑/↓)

### Responsive Behaviour
- **Mobile (< 768px)**: Single-column product grid, hamburger menu replaces mega-menu, filters in bottom sheet, checkout as full-page steps
- **Tablet (768–1024px)**: 2-column grid, sidebar filter collapsible
- **Desktop (> 1024px)**: 3–4 column grid, persistent left filter sidebar, multi-step checkout with side-by-side layout

## 7. Technical Notes
- **Performance**: Image optimization via Next.js Image component; lazy loading for below-fold images; ISR for product pages if feasible. Pagination on ALL data tables (storefront and admin): 20 items per page for storefront product grid, 25 items per page for admin tables (orders, products, customers, returns). Server-side pagination via LIMIT/OFFSET with total-count query.
- **Security**: Auth via NextAuth.js (credentials provider); bcrypt password hashing; CSRF protection; input sanitization; admin routes protected by middleware checking session role. Admin users share the `auth_users` table with `role: 'admin'` — no separate auth system. Middleware (src/middleware.ts) checks `auth()` session and redirects non-admin users away from /admin/* routes.
- **Image Storage**: Product images stored as URLs (text field) — during development, images can be local paths under `/public/products/` (e.g., `/products/handbag-01.jpg`). For production deployment on Vercel/serverless, images must be hosted externally (CDN, Cloudinary, or S3) since the serverless filesystem is ephemeral. The `url` field in `ProductImage` accepts absolute URLs. Admin product upload form accepts image uploads; for v1, uploaded files are saved to `/public/products/` (local dev) — production deployment must configure an external storage adapter.
- **Checkout & Stock Integrity**: Stock decrement happens ATOMICALLY within a Drizzle transaction at checkout submission — `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`. If stock is insufficient, the transaction rolls back and the user sees an "item out of stock" error. This prevents overselling when two users purchase the last item concurrently. The cart shows real-time stock availability via a quantity check before proceeding to payment step.
- **Payment (Simulated)**: The MVP checkout Step 3 renders a realistic card payment form (card number, expiry, CVV, name on card) with field formatting, but instead of calling a real gateway, it validates the form and immediately marks the order as `paymentStatus: 'paid'` on submit. This gives the user the authentic checkout feel without payment integration. A comment in the checkout action marks where the real gateway call would go. No actual card data is stored.
- **Seed Data**: A seed script (`scripts/seed.ts`) will create initial data: 8 categories (Handbags, Tote Bags, Clutches, Shoulder Bags, Crossbody Bags, Backpacks, Sling Bags, Wallet/Accessories), 1 admin user (admin@orzu.com / password: Admin123!), 2-3 sample products per category with placeholder images, and 1 sample deal (flash sale). Run via `npx tsx scripts/seed.ts` after `npm run dev`.
- **SEO**: Dynamic metadata per page (generateMetadata); structured data (Product, BreadcrumbList schema); sitemap.xml; semantic HTML
- **Edge Cases**: Zero stock items show "Out of Stock" with disabled add-to-cart; expired deals auto-hide; empty cart redirects to catalog; network errors show retry UI; browser back button works at every checkout step; checkout step state preserved if user navigates away and returns within the same session.
- **State Persistence**: Cart persists via cookies for guests; synced to DB on login; form data preserved across browser sessions via localStorage
- **Browser Support**: Modern browsers (Chrome, Firefox, Safari, Edge last 2 versions)

## 8. Out of Scope (v1)
- **Social login** (Google/Facebook) — deferred to v2; email+password only
- **Payment gateway integration** — MVP uses a simulated gateway; real integration (Stripe/JazzCash/Easypaisa) TBD
- **Abandoned cart email recovery** — requires email service integration; deferred
- **Mobile native app** — responsive web only for v1
- **Multi-language / i18n** — English-only v1; Urdu/Arabic deferred
- **Multi-currency** — PKR-only v1
- **Product reviews / ratings** — deferred to v2 for UGC
- **AI-powered recommendations** — simple related-by-category only; personalization algorithms deferred
- **Inventory alerts / low-stock notifications** — deferred
- **Bulk CSV product import/export** — deferred
- **Blog / content CMS** — deferred; brand story is hardcoded for v1

## 9. Market Positioning
ORZU competes in the fast-growing luxury handbag e-commerce space ($29.56B in 2024, projected $57.35B by 2035). Primary competitors include fast-fashion accessories players (Charles & Keith, Mango) and multi-brand marketplaces (Farfetch). Our differentiator: **a cohesive premium brand storefront with integrated admin intelligence** — the store itself communicates ORZU's brand identity through editorial-quality visuals, while the admin dashboard gives the operations team real-time analytics, returns management, and courier integration in one system. We chose to include: interactive analytics dashboards, multi-step checkout with guest support, coupon/tracking integration, and flash sales with countdown timers (from market differentiators). We deferred: social login, reviews/ratings, and AI recommendations to v2 — these add cost but aren't essential for launching the brand's flagship e-commerce presence.
