// ── Checkout Service ──────────────────────────────────────────────────
//
// Business logic for the checkout flow: stock validation, order processing,
// and order number generation.

import { OrderRepository, CartRepository, ProductRepository } from '@/lib/repositories';
import { orderSchema } from '@/lib/validations';
import type { ServerActionResponse } from '@/lib/types';
import type { Order } from '@/lib/schema';

interface StockCheckItem {
  productId: number;
  quantity: number;
}

interface StockValidationResult {
  valid: boolean;
  issues: Array<{
    productId: number;
    productName: string;
    available: number;
    requested: number;
  }>;
}

interface OrderProcessingInput {
  email: string;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  paymentMethod?: string;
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
}

/**
 * Validate stock availability for a list of cart items.
 * Returns a result with `valid: true` if all items have sufficient stock,
 * or a list of issues otherwise.
 */
export async function validateStock(
  items: StockCheckItem[],
): Promise<StockValidationResult> {
  const issues: StockValidationResult['issues'] = [];

  for (const item of items) {
    const product = await ProductRepository.findById(item.productId);
    if (!product) {
      issues.push({
        productId: item.productId,
        productName: 'Unknown Product',
        available: 0,
        requested: item.quantity,
      });
    } else if (product.stock < item.quantity) {
      issues.push({
        productId: item.productId,
        productName: product.name,
        available: product.stock,
        requested: item.quantity,
      });
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

/**
 * Process an order atomically:
 * 1. Validate stock for all items
 * 2. Create the order + order items in a transaction
 * 3. Decrement stock
 * 4. Clear the user's cart
 * 5. Return the created order
 */
export async function processOrder(
  data: OrderProcessingInput & { userId?: string | null; cartId?: string | null },
): Promise<ServerActionResponse<Order>> {
  try {
    // Validate input
    const parsed = orderSchema.safeParse({
      email: data.email,
      shippingAddressId: data.shippingAddressId,
      paymentMethod: data.paymentMethod,
      notes: data.notes,
    });

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    // Validate stock before processing
    const stockItems: StockCheckItem[] = data.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));

    const stockValidation = await validateStock(stockItems);
    if (!stockValidation.valid) {
      const messages = stockValidation.issues.map(
        (issue) =>
          `"${issue.productName}" has only ${issue.available} in stock, but ${issue.requested} requested`,
      );
      return { success: false, error: messages.join('; ') };
    }

    // Create the order via the repository (transactional)
    const order = await OrderRepository.create({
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
      items: data.items,
    });

    // Clear the user's cart after successful order
    if (data.cartId) {
      await CartRepository.clearCart(data.cartId);
    }

    return { success: true, data: order };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to process order';
    return { success: false, error: message };
  }
}

/**
 * Generate a unique order number.
 * Re-exports the utility function for convenience.
 */
export { generateOrderNumber } from '@/lib/utils';
