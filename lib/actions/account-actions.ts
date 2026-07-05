'use server';

import { auth } from '@/lib/auth';
import {
  OrderRepository,
  UserRepository,
} from '@/lib/repositories';
import { db, schema } from '@/lib/db';
import { eq, count } from 'drizzle-orm';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Get the order count for the currently authenticated user.
 */
export async function getMyOrderCountAction(): Promise<ServerActionResponse<{ count: number }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const [result] = await db
      .select({ total: count() })
      .from(schema.orders)
      .where(eq(schema.orders.userId, session.user.id));

    return { success: true, data: { count: result?.total ?? 0 } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch order count' };
  }
}

/**
 * Get the wishlist item count for the currently authenticated user.
 */
export async function getMyWishlistCountAction(): Promise<ServerActionResponse<{ count: number }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const [result] = await db
      .select({ total: count() })
      .from(schema.wishlistItems)
      .where(eq(schema.wishlistItems.userId, session.user.id));

    return { success: true, data: { count: result?.total ?? 0 } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch wishlist count' };
  }
}

/**
 * Get the address count for the currently authenticated user.
 */
export async function getMyAddressCountAction(): Promise<ServerActionResponse<{ count: number }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const [result] = await db
      .select({ total: count() })
      .from(schema.addresses)
      .where(eq(schema.addresses.userId, session.user.id));

    return { success: true, data: { count: result?.total ?? 0 } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch address count' };
  }
}

/**
 * Get all orders for the currently authenticated user.
 * Returns orders with item count.
 */
export async function getMyOrdersAction(): Promise<
  ServerActionResponse<
    Array<{
      id: string;
      orderNumber: string;
      createdAt: Date;
      status: string;
      total: number;
      itemCount: number;
    }>
  >
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const orders = await OrderRepository.findByUser(session.user.id);

    // For each order, count the items
    const ordersWithCount = await Promise.all(
      orders.map(async (order) => {
        const [itemCountResult] = await db
          .select({ total: count() })
          .from(schema.orderItems)
          .where(eq(schema.orderItems.orderId, order.id));

        return {
          id: order.id,
          orderNumber: order.orderNumber,
          createdAt: order.createdAt,
          status: order.status,
          total: order.total,
          itemCount: itemCountResult?.total ?? 0,
        };
      }),
    );

    return { success: true, data: ordersWithCount };
  } catch (error) {
    return { success: false, error: 'Failed to fetch orders' };
  }
}

/**
 * Get the full detail for a single order by ID.
 * Verifies the order belongs to the current user.
 * Returns order with items, shipping address, courier, and status history.
 */
export async function getOrderDetailAction(
  orderId: string,
): Promise<
  ServerActionResponse<{
    id: string;
    orderNumber: string;
    email: string;
    status: string;
    subtotal: number;
    shippingCost: number;
    discount: number;
    total: number;
    paymentMethod: string | null;
    paymentStatus: string;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    items: Array<{
      id: number;
      productId: number | null;
      productName: string;
      productImage: string | null;
      color: string | null;
      size: string | null;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
    address: {
      fullName: string;
      phone: string;
      street: string;
      city: string;
      province: string;
      country: string;
    } | null;
    courier: {
      courierName: string;
      trackingId: string;
      status: string;
    } | null;
    statusHistory: Array<{
      status: string;
      note: string | null;
      createdAt: Date;
    }>;
  }>
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const order = await OrderRepository.findById(orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Ensure the order belongs to the current user
    if (order.userId !== session.user.id) {
      return { success: false, error: 'Unauthorized' };
    }

    return { success: true, data: order as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch order detail' };
  }
}

/**
 * Get the currently authenticated user's profile details.
 * Returns user info including join date.
 */
export async function getMyProfileAction(): Promise<
  ServerActionResponse<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    createdAt: Date;
  }>
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const user = await UserRepository.findById(session.user.id);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    return {
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone ?? null,
        role: user.role,
        createdAt: user.createdAt,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch profile' };
  }
}
