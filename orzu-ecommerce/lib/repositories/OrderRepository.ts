import { db, schema } from '../db';
import {
  eq,
  and,
  or,
  like,
  desc,
  asc,
  gte,
  lte,
  count,
  sql,
} from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { generateOrderNumber } from '../utils';
import type { PaginatedResponse, OrderFilters } from '../types';

export const OrderRepository = {
  /**
   * Get paginated, filtered orders.
   *
   * Joins order_items so each row includes an item-count column.
   */
  async findAll(
    filters: OrderFilters = {},
  ): Promise<PaginatedResponse<schema.Order>> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const offset = (page - 1) * limit;

    const conditions: ReturnType<typeof and>[] = [];

    if (filters.status) {
      conditions.push(eq(schema.orders.status, filters.status));
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          like(schema.orders.orderNumber, pattern),
          like(schema.orders.email, pattern),
        )!,
      );
    }

    if (filters.dateFrom) {
      conditions.push(
        gte(
          schema.orders.createdAt,
          new Date(filters.dateFrom),
        ),
      );
    }

    if (filters.dateTo) {
      conditions.push(
        lte(
          schema.orders.createdAt,
          new Date(filters.dateTo),
        ),
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Total count
    const [countResult] = await db
      .select({ total: count() })
      .from(schema.orders)
      .where(whereClause);
    const total = countResult?.total ?? 0;

    // Data
    const data = await db
      .select()
      .from(schema.orders)
      .where(whereClause)
      .orderBy(desc(schema.orders.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Find an order by its primary key, including items, shipping
   * address, courier assignment, and status history.
   */
  async findById(id: string) {
    const [order] = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.id, id))
      .limit(1);
    if (!order) return null;

    const [items, address, courier, statusHistory] = await Promise.all([
      db
        .select()
        .from(schema.orderItems)
        .where(eq(schema.orderItems.orderId, id)),
      order.shippingAddressId
        ? db
            .select()
            .from(schema.addresses)
            .where(eq(schema.addresses.id, order.shippingAddressId))
            .limit(1)
            .then((r) => r[0] ?? null)
        : Promise.resolve(null),
      db
        .select()
        .from(schema.courierAssignments)
        .where(eq(schema.courierAssignments.orderId, id))
        .limit(1)
        .then((r) => r[0] ?? null),
      db
        .select()
        .from(schema.orderStatusHistory)
        .where(eq(schema.orderStatusHistory.orderId, id))
        .orderBy(desc(schema.orderStatusHistory.createdAt)),
    ]);

    return { ...order, items, address, courier, statusHistory };
  },

  /**
   * Get all orders for a given user.
   */
  async findByUser(userId: string) {
    return db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.userId, userId))
      .orderBy(desc(schema.orders.createdAt));
  },

  /**
   * Create an order with items and decrement stock in a single
   * transaction.
   */
  async create(data: {
    id?: string;
    userId?: string | null;
    email: string;
    subtotal: number;
    shippingCost: number;
    discount: number;
    total: number;
    paymentMethod?: string | null;
    shippingAddressId?: number | null;
    coupon?: string | null;
    notes?: string | null;
    items: Array<{
      productId: number;
      productName: string;
      productImage?: string | null;
      color?: string | null;
      size?: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
  }) {
    return db.transaction(async (tx) => {
      const orderId = data.id ?? uuidv4();
      const orderNumber = generateOrderNumber();

      const [order] = await tx
        .insert(schema.orders)
        .values({
          id: orderId,
          orderNumber,
          userId: data.userId ?? null,
          email: data.email,
          subtotal: data.subtotal,
          shippingCost: data.shippingCost,
          discount: data.discount,
          total: data.total,
          paymentMethod: data.paymentMethod ?? null,
          shippingAddressId: data.shippingAddressId ?? null,
          coupon: data.coupon ?? null,
          notes: data.notes ?? null,
        })
        .returning();

      // Insert order items
      if (data.items.length > 0) {
        await tx.insert(schema.orderItems).values(
          data.items.map((item) => ({
            orderId,
            ...item,
            productImage: item.productImage ?? null,
            color: item.color ?? null,
            size: item.size ?? null,
          })),
        );
      }

      // Decrement stock for each item
      for (const item of data.items) {
        await tx
          .update(schema.products)
          .set({
            stock: sql`${schema.products.stock} - ${item.quantity}`,
          })
          .where(eq(schema.products.id, item.productId));
      }

      // Record initial status in history
      await tx
        .insert(schema.orderStatusHistory)
        .values({
          orderId,
          status: 'pending',
          createdBy: data.userId ?? null,
        });

      return order;
    });
  },

  /**
   * Update the status of an order and record the change in the
   * status history.
   */
  async updateStatus(
    id: string,
    status: string,
    options?: { note?: string | null; createdBy?: string | null },
  ) {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .update(schema.orders)
        .set({ status: status as any })
        .where(eq(schema.orders.id, id))
        .returning();

      if (order) {
        await tx.insert(schema.orderStatusHistory).values({
          orderId: id,
          status,
          note: options?.note ?? null,
          createdBy: options?.createdBy ?? null,
        });
      }

      return order ?? null;
    });
  },

  /**
   * Get sales trend data (orders grouped by day for the last N days).
   */
  async getSalesTrend(days = 30) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await db
      .select({
        date: sql<string>`date(${schema.orders.createdAt})`,
        count: count(),
        revenue: sql<number>`COALESCE(SUM(${schema.orders.total}), 0)`,
      })
      .from(schema.orders)
      .where(
        and(
          gte(schema.orders.createdAt, since),
          or(
            eq(schema.orders.status, 'delivered'),
            eq(schema.orders.status, 'shipped'),
          )!,
        ),
      )
      .groupBy(sql`date(${schema.orders.createdAt})`)
      .orderBy(asc(sql`date(${schema.orders.createdAt})`));

    return rows;
  },
};
