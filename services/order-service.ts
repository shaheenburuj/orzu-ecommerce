// ── Order Service ─────────────────────────────────────────────────────
//
// Business logic for order management: retrieval, status updates, and
// sales trend analysis.

import { OrderRepository } from '@/lib/repositories';
import type { ServerActionResponse, OrderFilters, PaginatedResponse } from '@/lib/types';
import type { Order } from '@/lib/schema';
import { OrderStatus } from '@/lib/types';

/**
 * Get all orders for a given user, with optional filters and pagination.
 */
export async function getUserOrders(
  userId: string,
  filters?: OrderFilters,
): Promise<ServerActionResponse<PaginatedResponse<Order>>> {
  try {
    const result = await OrderRepository.findAll({
      ...filters,
      q: userId, // We'll use userId as a search term since findAll supports q
    });

    // Filter to only include orders belonging to the user
    const userOrders = await OrderRepository.findByUser(userId);
    const total = userOrders.length;

    return {
      success: true,
      data: {
        data: userOrders as Order[],
        total,
        page: filters?.page ?? 1,
        limit: filters?.limit ?? 20,
        totalPages: Math.ceil(total / (filters?.limit ?? 20)),
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch user orders' };
  }
}

/**
 * Get detailed information for a single order, including items,
 * address, courier, and status history.
 */
export async function getOrderDetail(
  orderId: string,
): Promise<
  ServerActionResponse<
    Order & {
      items: any[];
      address: any;
      courier: any;
      statusHistory: any[];
    }
  >
> {
  try {
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }
    return { success: true, data: order as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch order detail' };
  }
}

/**
 * Update the status of an order. Validates that the transition is valid
 * and records the change in the order status history.
 *
 * Valid transitions:
 *   pending → processing | cancelled
 *   processing → shipped | cancelled
 *   shipped → delivered | cancelled
 *   delivered → returned
 */
const VALID_TRANSITIONS: Record<string, string[]> = {
  [OrderStatus.Pending]: [OrderStatus.Processing, OrderStatus.Cancelled],
  [OrderStatus.Processing]: [OrderStatus.Shipped, OrderStatus.Cancelled],
  [OrderStatus.Shipped]: [OrderStatus.Delivered, OrderStatus.Cancelled],
  [OrderStatus.Delivered]: [OrderStatus.Returned],
  [OrderStatus.Cancelled]: [],
  [OrderStatus.Returned]: [],
};

export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  note?: string | null,
  userId?: string | null,
): Promise<ServerActionResponse<Order>> {
  try {
    // Fetch current order to validate the transition
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    const currentStatus = order.status as OrderStatus;
    const allowed = VALID_TRANSITIONS[currentStatus];

    if (!allowed || !allowed.includes(newStatus)) {
      return {
        success: false,
        error: `Cannot transition from "${currentStatus}" to "${newStatus}"`,
      };
    }

    const updated = await OrderRepository.updateStatus(orderId, newStatus, {
      note: note ?? null,
      createdBy: userId ?? null,
    });

    if (!updated) {
      return { success: false, error: 'Failed to update order status' };
    }

    return { success: true, data: updated };
  } catch (error) {
    return { success: false, error: 'Failed to update order status' };
  }
}

/**
 * Get daily sales trend data for the last N days.
 * Returns an array of { date, count, revenue } objects.
 */
export async function getSalesTrendData(
  days = 30,
): Promise<
  ServerActionResponse<Array<{ date: string; count: number; revenue: number }>>
> {
  try {
    const data = await OrderRepository.getSalesTrend(days);
    return { success: true, data: data as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch sales trend data' };
  }
}
