'use server';

import { revalidatePath } from 'next/cache';
import { OrderRepository } from '@/lib/repositories';
import { getOrderDetail as getOrderDetailService } from '@/services/order-service';
import type { ServerActionResponse, OrderFilters } from '@/lib/types';
import type { Order } from '@/lib/schema';

/**
 * Get paginated, filtered orders for the admin orders page.
 */
export async function getOrders(
  filters: OrderFilters = {}
): Promise<ServerActionResponse<import('@/lib/types').PaginatedResponse<Order>>> {
  try {
    const result = await OrderRepository.findAll(filters);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: 'Failed to fetch orders' };
  }
}

/**
 * Get detailed order information for the admin order detail page.
 * Includes items, address, courier, and status history.
 */
export async function getOrderDetail(
  orderId: string
): Promise<
  ServerActionResponse<Order & {
    items: any[];
    address: any;
    courier: any;
    statusHistory: any[];
  }>
> {
  try {
    const result = await getOrderDetailService(orderId);
    return result;
  } catch (error) {
    return { success: false, error: 'Failed to fetch order detail' };
  }
}
