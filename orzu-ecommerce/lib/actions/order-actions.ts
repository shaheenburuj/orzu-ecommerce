'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { checkoutSchema } from '@/lib/validations';
import { processOrder } from '@/services/checkout-service';
import { updateOrderStatus } from '@/services/order-service';
import type { ServerActionResponse } from '@/lib/types';
import type { Order } from '@/lib/schema';

/**
 * Create a new order from the checkout data.
 * Validates with checkoutSchema, processes the order (stock validation,
 * atomic creation), and returns the created order.
 *
 * On success, the caller should redirect to the order confirmation page.
 */
export async function createOrderAction(
  data: Record<string, unknown>,
): Promise<ServerActionResponse<Order>> {
  try {
    const parsed = checkoutSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e) => e.message).join('; '),
      };
    }

    // Extract items from the raw data (not part of checkoutSchema)
    const rawItems = data.items;
    const items = Array.isArray(rawItems)
      ? rawItems.map((item: any) => ({
          productId: Number(item.productId),
          productName: String(item.productName ?? ''),
          productImage: item.productImage ? String(item.productImage) : null,
          color: item.color ? String(item.color) : null,
          size: item.size ? String(item.size) : null,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
          totalPrice: Number(item.totalPrice),
        }))
      : [];

    if (items.length === 0) {
      return { success: false, error: 'Order must contain at least one item' };
    }

    const result = await processOrder({
      email: parsed.data.email,
      subtotal: Number(data.subtotal ?? 0),
      shippingCost: Number(data.shippingCost ?? 0),
      discount: Number(data.discount ?? 0),
      total: Number(data.total ?? 0),
      paymentMethod: parsed.data.paymentMethod,
      shippingAddressId: parsed.data.shippingAddressId ?? null,
      notes: parsed.data.notes ?? null,
      userId: data.userId ? String(data.userId) : null,
      cartId: data.cartId ? String(data.cartId) : null,
      items,
    });

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to create order' };
    }

    revalidatePath('/account/orders');
    revalidatePath('/account/orders/[id]', 'page');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create order';
    return { success: false, error: message };
  }
}

/**
 * Update the status of an existing order.
 * Validates the status transition and records it in history.
 */
export async function updateOrderStatusAction(
  orderId: string,
  status: import('@/lib/types').OrderStatus,
  note?: string | null,
): Promise<ServerActionResponse<Order>> {
  try {
    const result = await updateOrderStatus(orderId, status, note, null);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to update order status' };
    }

    revalidatePath('/account/orders/[id]', 'page');
    revalidatePath('/admin/orders');
    revalidatePath('/admin/orders/[id]', 'page');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update order status';
    return { success: false, error: message };
  }
}
