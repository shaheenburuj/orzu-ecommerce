import { db, schema } from '../db';
import { eq, and, desc, gte, lte } from 'drizzle-orm';
import type { NewDeal } from '../schema';

export const DealRepository = {
  /**
   * Get all deals ordered by creation date (newest first).
   */
  async findAll() {
    return db
      .select()
      .from(schema.deals)
      .orderBy(desc(schema.deals.createdAt));
  },

  /**
   * Get all currently active deals (isActive = true AND startDate <= now
   * AND endDate >= now).
   */
  async findActive() {
    const now = new Date();
    return db
      .select()
      .from(schema.deals)
      .where(
        and(
          eq(schema.deals.isActive, true),
          lte(schema.deals.startDate, now),
          gte(schema.deals.endDate, now),
        ),
      )
      .orderBy(desc(schema.deals.createdAt));
  },

  /**
   * Get all expired deals (endDate < now).
   */
  async findExpired() {
    return db
      .select()
      .from(schema.deals)
      .where(lte(schema.deals.endDate, new Date()))
      .orderBy(desc(schema.deals.createdAt));
  },

  /**
   * Find a single deal by its primary key.
   */
  async findById(id: number) {
    const rows = await db
      .select()
      .from(schema.deals)
      .where(eq(schema.deals.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Create a new deal.
   */
  async create(data: NewDeal) {
    const [deal] = await db
      .insert(schema.deals)
      .values(data)
      .returning();
    return deal;
  },

  /**
   * Update an existing deal.
   */
  async update(id: number, data: Partial<NewDeal>) {
    const [deal] = await db
      .update(schema.deals)
      .set(data)
      .where(eq(schema.deals.id, id))
      .returning();
    return deal ?? null;
  },

  /**
   * Delete a deal by its primary key.
   */
  async remove(id: number) {
    const [deal] = await db
      .delete(schema.deals)
      .where(eq(schema.deals.id, id))
      .returning();
    return deal ?? null;
  },

  /**
   * Get all products associated with a deal.
   */
  async findDealProducts(dealId: number) {
    return db
      .select()
      .from(schema.dealProducts)
      .leftJoin(
        schema.products,
        eq(schema.dealProducts.productId, schema.products.id),
      )
      .where(eq(schema.dealProducts.dealId, dealId));
  },

  /**
   * Add products to a deal (replaces existing associations).
   */
  async setDealProducts(dealId: number, productIds: number[]) {
    await db
      .delete(schema.dealProducts)
      .where(eq(schema.dealProducts.dealId, dealId));

    if (productIds.length > 0) {
      await db.insert(schema.dealProducts).values(
        productIds.map((productId) => ({ dealId, productId })),
      );
    }
  },
};
