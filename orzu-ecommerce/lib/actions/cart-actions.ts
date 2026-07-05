'use server';

import { revalidatePath } from 'next/cache';
import { addToCart, updateCartItem, removeFromCart } from '@/services/cart-service';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Add a product to the cart via the server-side cart service.
 * Returns the updated cart item on success.
 */
export async function addToCartAction(
  cartId: string,
  productId: number,
  color?: string | null,
  size?: string | null,
  quantity = 1,
): Promise<ServerActionResponse<import('@/lib/schema').CartItem>> {
  try {
    const result = await addToCart(
      cartId,
      productId,
      color ?? null,
      size ?? null,
      quantity,
    );

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to add item to cart' };
    }

    revalidatePath('/cart');
    revalidatePath('/products/[slug]', 'page');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to add item to cart';
    return { success: false, error: message };
  }
}

/**
 * Update the quantity of a specific cart item.
 * Setting quantity to 0 removes the item.
 */
export async function updateCartItemAction(
  cartItemId: number,
  quantity: number,
): Promise<ServerActionResponse<import('@/lib/schema').CartItem | null>> {
  try {
    const result = await updateCartItem(cartItemId, quantity);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to update cart item' };
    }

    revalidatePath('/cart');
    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update cart item';
    return { success: false, error: message };
  }
}

/**
 * Remove an item from the cart entirely.
 */
export async function removeFromCartAction(
  cartItemId: number,
): Promise<ServerActionResponse<import('@/lib/schema').CartItem | null>> {
  try {
    const result = await removeFromCart(cartItemId);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to remove item from cart' };
    }

    revalidatePath('/cart');
    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to remove item from cart';
    return { success: false, error: message };
  }
}

/**
 * Clear all items from a cart.
 */
export async function clearCartAction(
  cartId: string,
): Promise<ServerActionResponse<void>> {
  try {
    const CartRepository = (await import('@/lib/repositories')).CartRepository;
    await CartRepository.clearCart(cartId);
    revalidatePath('/cart');
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to clear cart';
    return { success: false, error: message };
  }
}
