import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';

// ── Helper for timestamps ────────────────────────────────────────────
const createdAt = () =>
  integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date());

const updatedAt = () =>
  integer('updated_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date());

// ── Auth Users ────────────────────────────────────────────────────────
export const authUsers = sqliteTable('auth_users', {
  id:           text('id').primaryKey(),
  name:         text('name').notNull(),
  email:        text('email').notNull().unique(),
  phone:        text('phone'),
  passwordHash: text('password_hash').notNull(),
  role:         text('role', { enum: ['customer', 'admin'] })
                  .notNull()
                  .default('customer'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type AuthUser = typeof authUsers.$inferSelect;
export type NewAuthUser = typeof authUsers.$inferInsert;

// ── Categories ────────────────────────────────────────────────────────
export const categories = sqliteTable('categories', {
  id:          integer('id').primaryKey({ autoIncrement: true }),
  name:        text('name').notNull(),
  slug:        text('slug').notNull().unique(),
  description: text('description'),
  parentId:    integer('parent_id').references((): any => categories.id),
  image:       text('image'),
  sortOrder:   integer('sort_order').notNull().default(0),
  createdAt: createdAt(),
});

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;

// ── Products ──────────────────────────────────────────────────────────
export const products = sqliteTable('products', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  name:         text('name').notNull(),
  slug:         text('slug').notNull().unique(),
  description:  text('description'),
  sku:          text('sku').notNull().unique(),
  categoryId:   integer('category_id').references(() => categories.id),
  price:        integer('price').notNull(),
  discountPrice: integer('discount_price'),
  material:     text('material'),
  stock:        integer('stock').notNull().default(0),
  status:       text('status', { enum: ['active', 'draft'] })
                  .notNull()
                  .default('draft'),
  isNew:        integer('is_new', { mode: 'boolean' }).notNull().default(false),
  isTrending:   integer('is_trending', { mode: 'boolean' }).notNull().default(false),
  tags:         text('tags'),
  createdAt:    createdAt(),
  updatedAt:    updatedAt(),
});

export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;

// ── Product Images ────────────────────────────────────────────────────
export const productImages = sqliteTable('product_images', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
               .notNull()
               .references(() => products.id, { onDelete: 'cascade' }),
  url:       text('url').notNull(),
  alt:       text('alt'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export type ProductImage = typeof productImages.$inferSelect;
export type NewProductImage = typeof productImages.$inferInsert;

// ── Product Colors ────────────────────────────────────────────────────
export const productColors = sqliteTable('product_colors', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
               .notNull()
               .references(() => products.id, { onDelete: 'cascade' }),
  name:      text('name').notNull(),
  hexCode:   text('hex_code').notNull(),
});

export type ProductColor = typeof productColors.$inferSelect;
export type NewProductColor = typeof productColors.$inferInsert;

// ── Product Sizes ─────────────────────────────────────────────────────
export const productSizes = sqliteTable('product_sizes', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
               .notNull()
               .references(() => products.id, { onDelete: 'cascade' }),
  name:      text('name').notNull(),
});

export type ProductSize = typeof productSizes.$inferSelect;
export type NewProductSize = typeof productSizes.$inferInsert;

// ── Addresses ─────────────────────────────────────────────────────────
export const addresses = sqliteTable('addresses', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  userId:    text('user_id')
               .notNull()
               .references(() => authUsers.id, { onDelete: 'cascade' }),
  label:     text('label'),
  fullName:  text('full_name').notNull(),
  phone:     text('phone').notNull(),
  street:    text('street').notNull(),
  city:      text('city').notNull(),
  province:  text('province').notNull(),
  country:   text('country').notNull().default('Pakistan'),
  isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
  createdAt: createdAt(),
});

export type Address = typeof addresses.$inferSelect;
export type NewAddress = typeof addresses.$inferInsert;

// ── Carts ─────────────────────────────────────────────────────────────
export const carts = sqliteTable('carts', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').references(() => authUsers.id, { onDelete: 'set null' }),
  sessionId: text('session_id'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export type Cart = typeof carts.$inferSelect;
export type NewCart = typeof carts.$inferInsert;

// ── Cart Items ────────────────────────────────────────────────────────
export const cartItems = sqliteTable('cart_items', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  cartId:    text('cart_id')
               .notNull()
               .references(() => carts.id, { onDelete: 'cascade' }),
  productId: integer('product_id')
               .notNull()
               .references(() => products.id),
  color:     text('color'),
  size:      text('size'),
  quantity:  integer('quantity').notNull().default(1),
  createdAt: createdAt(),
});

export type CartItem = typeof cartItems.$inferSelect;
export type NewCartItem = typeof cartItems.$inferInsert;

// ── Orders ────────────────────────────────────────────────────────────
export const orders = sqliteTable('orders', {
  id:               text('id').primaryKey(),
  orderNumber:      text('order_number').notNull().unique(),
  userId:           text('user_id').references(() => authUsers.id, { onDelete: 'set null' }),
  email:            text('email').notNull(),
  status:           text('status', {
                      enum: [
                        'pending',
                        'processing',
                        'shipped',
                        'delivered',
                        'cancelled',
                        'returned',
                      ],
                    }).notNull().default('pending'),
  subtotal:         integer('subtotal').notNull(),
  shippingCost:     integer('shipping_cost').notNull().default(0),
  discount:         integer('discount').notNull().default(0),
  total:            integer('total').notNull(),
  paymentMethod:    text('payment_method'),
  paymentStatus:    text('payment_status', {
                      enum: ['pending', 'paid', 'failed', 'refunded'],
                    }).notNull().default('pending'),
  shippingAddressId: integer('shipping_address_id').references(() => addresses.id),
  coupon:            text('coupon'),
  notes:             text('notes'),
  createdAt:         createdAt(),
  updatedAt:         updatedAt(),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;

// ── Order Items ───────────────────────────────────────────────────────
export const orderItems = sqliteTable('order_items', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  orderId:      text('order_id')
                  .notNull()
                  .references(() => orders.id, { onDelete: 'cascade' }),
  productId:    integer('product_id').references(() => products.id),
  productName:  text('product_name').notNull(),
  productImage: text('product_image'),
  color:        text('color'),
  size:         text('size'),
  quantity:     integer('quantity').notNull(),
  unitPrice:    integer('unit_price').notNull(),
  totalPrice:   integer('total_price').notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type NewOrderItem = typeof orderItems.$inferInsert;

// ── Order Status History ──────────────────────────────────────────────
export const orderStatusHistory = sqliteTable('order_status_history', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  orderId:   text('order_id')
               .notNull()
               .references(() => orders.id, { onDelete: 'cascade' }),
  status:    text('status').notNull(),
  note:      text('note'),
  createdBy: text('created_by').references(() => authUsers.id),
  createdAt: createdAt(),
});

export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type NewOrderStatusHistory = typeof orderStatusHistory.$inferInsert;

// ── Wishlist Items ────────────────────────────────────────────────────
export const wishlistItems = sqliteTable(
  'wishlist_items',
  {
    id:        integer('id').primaryKey({ autoIncrement: true }),
    userId:    text('user_id')
                 .notNull()
                 .references(() => authUsers.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
                 .notNull()
                 .references(() => products.id),
    createdAt: createdAt(),
  },
  (table) => ({
    userProductUnique: uniqueIndex('wishlist_user_product_unique').on(
      table.userId,
      table.productId,
    ),
  }),
);

export type WishlistItem = typeof wishlistItems.$inferSelect;
export type NewWishlistItem = typeof wishlistItems.$inferInsert;

// ── Return Requests ───────────────────────────────────────────────────
export const returnRequests = sqliteTable('return_requests', {
  id:          integer('id').primaryKey({ autoIncrement: true }),
  orderId:     text('order_id')
                 .notNull()
                 .references(() => orders.id),
  orderItemId: integer('order_item_id')
                 .notNull()
                 .references(() => orderItems.id),
  userId:      text('user_id')
                 .notNull()
                 .references(() => authUsers.id),
  reason:      text('reason').notNull(),
  status:      text('status', {
                 enum: ['requested', 'approved', 'rejected', 'refunded'],
               }).notNull().default('requested'),
  adminNote:   text('admin_note'),
  refundAmount: integer('refund_amount'),
  createdAt:   createdAt(),
  updatedAt:   updatedAt(),
});

export type ReturnRequest = typeof returnRequests.$inferSelect;
export type NewReturnRequest = typeof returnRequests.$inferInsert;

// ── Courier Assignments ───────────────────────────────────────────────
export const courierAssignments = sqliteTable('courier_assignments', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  orderId:      text('order_id')
                  .notNull()
                  .references(() => orders.id)
                  .unique(),
  courierName:  text('courier_name').notNull(),
  trackingId:   text('tracking_id').notNull(),
  status:       text('status', {
                  enum: ['pending', 'picked_up', 'in_transit', 'delivered', 'failed'],
                }).notNull().default('pending'),
  createdAt:    createdAt(),
  updatedAt:    updatedAt(),
});

export type CourierAssignment = typeof courierAssignments.$inferSelect;
export type NewCourierAssignment = typeof courierAssignments.$inferInsert;

// ── Deals ─────────────────────────────────────────────────────────────
export const deals = sqliteTable('deals', {
  id:            integer('id').primaryKey({ autoIncrement: true }),
  title:         text('title').notNull(),
  description:   text('description'),
  type:          text('type', {
                   enum: ['percentage', 'fixed', 'bundle', 'flash_sale'],
                 }).notNull(),
  discountValue: integer('discount_value').notNull(),
  minPurchase:   integer('min_purchase'),
  startDate:     integer('start_date', { mode: 'timestamp' }).notNull(),
  endDate:       integer('end_date', { mode: 'timestamp' }).notNull(),
  isActive:      integer('is_active', { mode: 'boolean' }).notNull().default(true),
  image:         text('image'),
  createdAt:     createdAt(),
});

export type Deal = typeof deals.$inferSelect;
export type NewDeal = typeof deals.$inferInsert;

// ── Deal Products ─────────────────────────────────────────────────────
export const dealProducts = sqliteTable(
  'deal_products',
  {
    id:        integer('id').primaryKey({ autoIncrement: true }),
    dealId:    integer('deal_id')
                 .notNull()
                 .references(() => deals.id, { onDelete: 'cascade' }),
    productId: integer('product_id')
                 .notNull()
                 .references(() => products.id),
  },
  (table) => ({
    dealProductUnique: uniqueIndex('deal_product_unique').on(
      table.dealId,
      table.productId,
    ),
  }),
);

export type DealProduct = typeof dealProducts.$inferSelect;
export type NewDealProduct = typeof dealProducts.$inferInsert;

// ── Newsletter Subscribers ────────────────────────────────────────────
export const newsletterSubscribers = sqliteTable('newsletter_subscribers', {
  id:           integer('id').primaryKey({ autoIncrement: true }),
  email:        text('email').notNull().unique(),
  subscribedAt: createdAt(),
  isActive:     integer('is_active', { mode: 'boolean' }).notNull().default(true),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type NewNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;

// ── Page Visits (Analytics) ───────────────────────────────────────────
export const pageVisits = sqliteTable('page_visits', {
  id:        integer('id').primaryKey({ autoIncrement: true }),
  path:      text('path').notNull(),
  sessionId: text('session_id'),
  userId:    text('user_id').references(() => authUsers.id),
  timestamp: integer('timestamp', { mode: 'timestamp' })
               .notNull()
               .$defaultFn(() => new Date()),
});

export type PageVisit = typeof pageVisits.$inferSelect;
export type NewPageVisit = typeof pageVisits.$inferInsert;
