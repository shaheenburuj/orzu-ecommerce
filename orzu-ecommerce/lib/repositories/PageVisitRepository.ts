import { db, schema } from '../db';
import { eq, and, gte, desc, asc, count, sql } from 'drizzle-orm';

export const PageVisitRepository = {
  /**
   * Record a page visit.
   */
  async recordVisit(data: {
    path: string;
    sessionId?: string | null;
    userId?: string | null;
  }) {
    const [visit] = await db
      .insert(schema.pageVisits)
      .values({
        path: data.path,
        sessionId: data.sessionId ?? null,
        userId: data.userId ?? null,
      })
      .returning();
    return visit;
  },

  /**
   * Get visitor traffic stats grouped by day for the last N days.
   */
  async getTrafficStats(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await db
      .select({
        date: sql<string>`date(${schema.pageVisits.timestamp})`,
        visits: count(),
        uniqueSessions: sql<number>`COUNT(DISTINCT ${schema.pageVisits.sessionId})`,
      })
      .from(schema.pageVisits)
      .where(gte(schema.pageVisits.timestamp, since))
      .groupBy(sql`date(${schema.pageVisits.timestamp})`)
      .orderBy(asc(sql`date(${schema.pageVisits.timestamp})`));

    return rows;
  },

  /**
   * Get the most visited pages.
   */
  async getTopPages(limit = 10) {
    return db
      .select({
        path: schema.pageVisits.path,
        visits: count(),
      })
      .from(schema.pageVisits)
      .groupBy(schema.pageVisits.path)
      .orderBy(desc(count()))
      .limit(limit);
  },

  /**
   * Get conversion funnel data.
   *
   * Returns counts for each step of the funnel:
   *   1. Visitors (unique sessions)
   *   2. Visited product pages (path starting with /products/)
   *   3. Cart interactions (visited /cart)
   *   4. Checkout started (visited /checkout)
   *   5. Orders completed (count of orders table)
   */
  async getConversionFunnel(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const totalVisitors = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${schema.pageVisits.sessionId})` })
      .from(schema.pageVisits)
      .where(gte(schema.pageVisits.timestamp, since))
      .then((r) => r[0]?.count ?? 0);

    const productPageViews = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${schema.pageVisits.sessionId})` })
      .from(schema.pageVisits)
      .where(
        and(
          gte(schema.pageVisits.timestamp, since),
          sql`${schema.pageVisits.path} LIKE '/products/%'`,
        ),
      )
      .then((r) => r[0]?.count ?? 0);

    const cartVisits = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${schema.pageVisits.sessionId})` })
      .from(schema.pageVisits)
      .where(
        and(
          gte(schema.pageVisits.timestamp, since),
          eq(schema.pageVisits.path, '/cart'),
        ),
      )
      .then((r) => r[0]?.count ?? 0);

    const checkoutVisits = await db
      .select({ count: sql<number>`COUNT(DISTINCT ${schema.pageVisits.sessionId})` })
      .from(schema.pageVisits)
      .where(
        and(
          gte(schema.pageVisits.timestamp, since),
          eq(schema.pageVisits.path, '/checkout'),
        ),
      )
      .then((r) => r[0]?.count ?? 0);

    const [ordersResult] = await db
      .select({ count: count() })
      .from(schema.orders)
      .where(gte(schema.orders.createdAt, since));
    const ordersCompleted = ordersResult?.count ?? 0;

    return {
      visitors: totalVisitors,
      productPageViews,
      cartVisits,
      checkoutVisits,
      ordersCompleted,
      funnel: [
        { step: 'Visitors', count: totalVisitors },
        { step: 'Product Page Views', count: productPageViews },
        { step: 'Cart Visits', count: cartVisits },
        { step: 'Checkout Visits', count: checkoutVisits },
        { step: 'Orders Completed', count: ordersCompleted },
      ],
    };
  },
};
