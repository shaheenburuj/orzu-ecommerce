import { db, schema } from '../db';
import {
  eq,
  and,
  like,
  desc,
  count,
  type SQLWrapper,
} from 'drizzle-orm';
import type { PaginatedResponse, AdminTableFilters } from '../types';

export const ReturnRepository = {
  /**
   * Get paginated return requests with optional search and status filter.
   */
  async findAll(
    filters: AdminTableFilters & { status?: string } = {},
  ): Promise<PaginatedResponse<schema.ReturnRequest>> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions: SQLWrapper[] = [];

    if (filters.status) {
      conditions.push(eq(schema.returnRequests.status, filters.status as any));
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(like(schema.returnRequests.reason, pattern));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [countResult] = await db
      .select({ total: count() })
      .from(schema.returnRequests)
      .where(whereClause);
    const total = countResult?.total ?? 0;

    const data = await db
      .select()
      .from(schema.returnRequests)
      .where(whereClause)
      .orderBy(desc(schema.returnRequests.createdAt))
      .limit(limit)
      .offset(offset);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  /**
   * Find a return request by its primary key.
   */
  async findById(id: number) {
    const rows = await db
      .select()
      .from(schema.returnRequests)
      .where(eq(schema.returnRequests.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Create a new return request.
   */
  async create(data: {
    orderId: string;
    orderItemId: number;
    userId: string;
    reason: string;
  }) {
    const [request] = await db
      .insert(schema.returnRequests)
      .values({
        orderId: data.orderId,
        orderItemId: data.orderItemId,
        userId: data.userId,
        reason: data.reason,
      })
      .returning();
    return request;
  },

  /**
   * Update the status (and optionally admin note / refund amount) of
   * a return request.
   */
  async updateStatus(
    id: number,
    data: {
      status: 'requested' | 'approved' | 'rejected' | 'refunded';
      adminNote?: string | null;
      refundAmount?: number | null;
    },
  ) {
    const updateData: Record<string, unknown> = { status: data.status };
    if (data.adminNote !== undefined) updateData.adminNote = data.adminNote;
    if (data.refundAmount !== undefined) updateData.refundAmount = data.refundAmount;

    const [request] = await db
      .update(schema.returnRequests)
      .set(updateData)
      .where(eq(schema.returnRequests.id, id))
      .returning();
    return request ?? null;
  },
};
