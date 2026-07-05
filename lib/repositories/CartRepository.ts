import { db, schema } from '../db';
import { eq, and, desc, sql } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export const CartRepository = {
  /**
   * Find a cart by user ID or session ID (priority: user > session).
   */
  async findByUserOrSession(userId?: string | null, sessionId?: string | null) {
    if (userId) {
      const rows = await db
        .select()
        .from(schema.carts)
        .where(eq(schema.carts.userId, userId))
        .limit(1);
      if (rows[0]) return rows[0];
    }

    if (sessionId) {
      const rows = await db
        .select()
        .from(schema.carts)
        .where(eq(schema.carts.sessionId, sessionId))
        .limit(1);
      if (rows[0]) return rows[0];
    }

    return null;
  },

  /**
   * Find an existing cart or create a new one.
   */
  async findOrCreate(options: { userId?: string | null; sessionId?: string | null }) {
    const existing = await this.findByUserOrSession(options.userId, options.sessionId);
    if (existing) return existing;

    const id = uuidv4();
    const [cart] = await db
      .insert(schema.carts)
      .values({
        id,
        userId: options.userId ?? null,
        sessionId: options.sessionId ?? null,
      })
      .returning();
    return cart;
  },

  /**
   * Add an item to a cart (or increment quantity if the same
   * product/color/size already exists).
   */
  async addItem(
    cartId: string,
    data: {
      productId: number;
      color?: string | null;
      size?: string | null;
      quantity?: number;
    },
  ) {
    // Check for an existing row with the same product+color+size
    const matchConditions: ReturnType<typeof eq>[] = [
      eq(schema.cartItems.cartId, cartId),
      eq(schema.cartItems.productId, data.productId),
    ];
    if (data.color) {
      matchConditions.push(eq(schema.cartItems.color, data.color));
    } else {
      matchConditions.push(sql`${schema.cartItems.color} IS NULL` as any);
    }
    if (data.size) {
      matchConditions.push(eq(schema.cartItems.size, data.size));
    } else {
      matchConditions.push(sql`${schema.cartItems.size} IS NULL` as any);
    }

    const existingItems = await db
      .select()
      .from(schema.cartItems)
      .where(and(...matchConditions))
      .limit(1);

    const qty = data.quantity ?? 1;

    if (existingItems[0]) {
      const [item] = await db
        .update(schema.cartItems)
        .set({
          quantity: sql`${schema.cartItems.quantity} + ${qty}`,
        })
        .where(eq(schema.cartItems.id, existingItems[0].id))
        .returning();
      return item;
    }

    const [item] = await db
      .insert(schema.cartItems)
      .values({
        cartId,
        productId: data.productId,
        color: data.color ?? null,
        size: data.size ?? null,
        quantity: qty,
      })
      .returning();
    return item;
  },

  /**
   * Update the quantity of a specific cart item.
   */
  async updateItemQuantity(itemId: number, quantity: number) {
    if (quantity <= 0) {
      return this.removeItem(itemId);
    }

    const [item] = await db
      .update(schema.cartItems)
      .set({ quantity })
      .where(eq(schema.cartItems.id, itemId))
      .returning();
    return item ?? null;
  },

  /**
   * Remove a single item from a cart.
   */
  async removeItem(itemId: number) {
    const [item] = await db
      .delete(schema.cartItems)
      .where(eq(schema.cartItems.id, itemId))
      .returning();
    return item ?? null;
  },

  /**
   * Remove all items from a cart.
   */
  async clearCart(cartId: string) {
    await db
      .delete(schema.cartItems)
      .where(eq(schema.cartItems.cartId, cartId));
  },

  /**
   * Get all items in a cart, each joined with the product for
   * current price / stock / slug.
   */
  async getCartItems(cartId: string) {
    return db
      .select()
      .from(schema.cartItems)
      .leftJoin(
        schema.products,
        eq(schema.cartItems.productId, schema.products.id),
      )
      .where(eq(schema.cartItems.cartId, cartId));
  },

  /**
   * Get the full cart with items and joined product data, or null if
   * no cart exists.
   */
  async getCartSummary(userId?: string | null, sessionId?: string | null) {
    const cart = await this.findByUserOrSession(userId, sessionId);
    if (!cart) return null;

    const items = await this.getCartItems(cart.id);

    let subtotal = 0;
    let itemCount = 0;
    for (const row of items) {
      const product = row.products;
      const cartItem = row.cart_items;
      if (product) {
        const price =
          product.discountPrice && product.discountPrice > 0
            ? product.discountPrice
            : product.price;
        subtotal += price * cartItem.quantity;
        itemCount += cartItem.quantity;
      }
    }

    return {
      cart,
      items,
      subtotal,
      itemCount,
    };
  },
};
