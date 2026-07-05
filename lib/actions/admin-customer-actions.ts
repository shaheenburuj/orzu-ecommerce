'use server';

import { db, schema } from '@/lib/db';
import { eq, desc, count, sql, like, or, and } from 'drizzle-orm';
import { UserRepository } from '@/lib/repositories';
import type { ServerActionResponse, AdminTableFilters } from '@/lib/types';
import type { AuthUser, Address } from '@/lib/schema';

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  joinDate: string;
  status: 'active' | 'inactive';
}

/**
 * Get paginated customers with order stats.
 */
export async function getCustomers(
  filters: AdminTableFilters = {}
): Promise<ServerActionResponse<{ data: CustomerRow[]; total: number }>> {
  try {
    const result = await UserRepository.findAll(filters);

    const rows: CustomerRow[] = await Promise.all(
      result.data.map(async (user) => {
        const [orderStats] = await db
          .select({
            orderCount: count(),
            totalSpent: sql<number>`COALESCE(SUM(${schema.orders.total}), 0)`,
          })
          .from(schema.orders)
          .where(eq(schema.orders.userId, user.id));

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          orders: orderStats?.orderCount ?? 0,
          totalSpent: orderStats?.totalSpent ?? 0,
          joinDate: new Date(user.createdAt).toISOString().split('T')[0],
          status: ((orderStats?.orderCount ?? 0) > 0 ? 'active' : 'inactive') as 'active' | 'inactive',
        };
      })
    );

    return { success: true, data: { data: rows, total: result.total } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch customers' };
  }
}

interface CustomerDetailData {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive';
  ordersCount: number;
  totalSpent: number;
  joinDate: string;
  addresses: Address[];
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    date: string;
    total: number;
    status: string;
  }>;
}

/**
 * Get full customer detail including order stats, addresses, and recent orders.
 */
export async function getCustomerDetail(
  customerId: string
): Promise<ServerActionResponse<CustomerDetailData>> {
  try {
    const user = await UserRepository.findById(customerId);
    if (!user) {
      return { success: false, error: 'Customer not found' };
    }

    // Get order stats
    const [orderStats] = await db
      .select({
        orderCount: count(),
        totalSpent: sql<number>`COALESCE(SUM(${schema.orders.total}), 0)`,
      })
      .from(schema.orders)
      .where(eq(schema.orders.userId, customerId));

    // Get recent orders
    const recentOrders = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.userId, customerId))
      .orderBy(desc(schema.orders.createdAt))
      .limit(5);

    // Get addresses
    const addresses = await db
      .select()
      .from(schema.addresses)
      .where(eq(schema.addresses.userId, customerId));

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        status: ((orderStats?.orderCount ?? 0) > 0 ? 'active' : 'inactive') as 'active' | 'inactive',
        ordersCount: orderStats?.orderCount ?? 0,
        totalSpent: orderStats?.totalSpent ?? 0,
        joinDate: new Date(user.createdAt).toISOString().split('T')[0],
        addresses: addresses as Address[],
        recentOrders: recentOrders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          date: new Date(o.createdAt).toISOString().split('T')[0],
          total: o.total,
          status: o.status,
        })),
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch customer detail' };
  }
}
