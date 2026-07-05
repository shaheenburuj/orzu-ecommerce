import { db, schema } from '../db';
import { eq } from 'drizzle-orm';

export const CourierRepository = {
  /**
   * Find a courier assignment by order ID.
   */
  async findByOrder(orderId: string) {
    const rows = await db
      .select()
      .from(schema.courierAssignments)
      .where(eq(schema.courierAssignments.orderId, orderId))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Create a courier assignment, or update it if one already exists
   * for this order.
   */
  async upsert(data: {
    orderId: string;
    courierName: string;
    trackingId: string;
    status?: 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'failed';
  }) {
    const existing = await this.findByOrder(data.orderId);

    if (existing) {
      const [assignment] = await db
        .update(schema.courierAssignments)
        .set({
          courierName: data.courierName,
          trackingId: data.trackingId,
          status: data.status ?? 'pending',
        })
        .where(eq(schema.courierAssignments.id, existing.id))
        .returning();
      return assignment;
    }

    const [assignment] = await db
      .insert(schema.courierAssignments)
      .values({
        orderId: data.orderId,
        courierName: data.courierName,
        trackingId: data.trackingId,
        status: data.status ?? 'pending',
      })
      .returning();
    return assignment;
  },

  /**
   * Update the tracking status of an existing courier assignment.
   */
  async updateStatus(
    id: number,
    status: 'pending' | 'picked_up' | 'in_transit' | 'delivered' | 'failed',
  ) {
    const [assignment] = await db
      .update(schema.courierAssignments)
      .set({ status })
      .where(eq(schema.courierAssignments.id, id))
      .returning();
    return assignment ?? null;
  },
};
