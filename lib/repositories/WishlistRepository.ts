import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';

export const WishlistRepository = {
  /**
   * Get all wishlist items for a user, joined with product data.
   */
  async findByUser(userId: string) {
    return db
      .select()
      .from(schema.wishlistItems)
      .leftJoin(
        schema.products,
        eq(schema.wishlistItems.productId, schema.products.id),
      )
      .where(eq(schema.wishlistItems.userId, userId))
      .orderBy(schema.wishlistItems.createdAt);
  },

  /**
   * Add a product to a user's wishlist.  Returns the new row, or
   * the existing row if it was already wishlisted.
   */
  async addItem(userId: string, productId: number) {
    const existing = await db
      .select()
      .from(schema.wishlistItems)
      .where(
        and(
          eq(schema.wishlistItems.userId, userId),
          eq(schema.wishlistItems.productId, productId),
        ),
      )
      .limit(1);

    if (existing[0]) return existing[0];

    const [item] = await db
      .insert(schema.wishlistItems)
      .values({ userId, productId })
      .returning();
    return item;
  },

  /**
   * Remove a product from a user's wishlist.
   */
  async removeItem(userId: string, productId: number) {
    const [item] = await db
      .delete(schema.wishlistItems)
      .where(
        and(
          eq(schema.wishlistItems.userId, userId),
          eq(schema.wishlistItems.productId, productId),
        ),
      )
      .returning();
    return item ?? null;
  },

  /**
   * Check whether a specific product is in a user's wishlist.
   */
  async isWishlisted(userId: string, productId: number) {
    const rows = await db
      .select()
      .from(schema.wishlistItems)
      .where(
        and(
          eq(schema.wishlistItems.userId, userId),
          eq(schema.wishlistItems.productId, productId),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  },
};
