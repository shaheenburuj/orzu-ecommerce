// ── Cart Service ───────────────────────────────────────────────────────
//
// Business logic for shopping cart operations: retrieval, item management,
// guest-to-user merging, and summary calculation.

import { CartRepository, ProductRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { Cart, CartItem, Product } from '@/lib/schema';

interface CartSummary {
  cart: Cart;
  items: Array<{
    cart_items: CartItem;
    products: Product | null;
  }>;
  subtotal: number;
  itemCount: number;
}

interface CartItemWithProduct {
  cart_items: CartItem;
  products: Product | null;
}

/**
 * Get or create a cart for the given user or session.
 */
export async function getOrCreateCart(
  userId?: string | null,
  sessionId?: string | null,
): Promise<ServerActionResponse<Cart>> {
  try {
    const cart = await CartRepository.findOrCreate({
      userId: userId ?? null,
      sessionId: sessionId ?? null,
    });
    return { success: true, data: cart };
  } catch (error) {
    return { success: false, error: 'Failed to get or create cart' };
  }
}

/**
 * Add a product to a cart. Validates stock availability before adding.
 */
export async function addToCart(
  cartId: string,
  productId: number,
  color?: string | null,
  size?: string | null,
  quantity = 1,
): Promise<ServerActionResponse<CartItem>> {
  try {
    // Validate the product exists and has sufficient stock
    const product = await ProductRepository.findById(productId);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    if (product.stock < quantity) {
      return { success: false, error: 'Insufficient stock' };
    }

    const item = await CartRepository.addItem(cartId, {
      productId,
      color: color ?? null,
      size: size ?? null,
      quantity,
    });

    return { success: true, data: item };
  } catch (error) {
    return { success: false, error: 'Failed to add item to cart' };
  }
}

/**
 * Update the quantity of a specific cart item.
 */
export async function updateCartItem(
  cartItemId: number,
  quantity: number,
): Promise<ServerActionResponse<CartItem | null>> {
  try {
    if (quantity < 0) {
      return { success: false, error: 'Quantity cannot be negative' };
    }

    const item = await CartRepository.updateItemQuantity(cartItemId, quantity);
    return { success: true, data: item };
  } catch (error) {
    return { success: false, error: 'Failed to update cart item' };
  }
}

/**
 * Remove an item from a cart.
 */
export async function removeFromCart(
  cartItemId: number,
): Promise<ServerActionResponse<CartItem | null>> {
  try {
    const item = await CartRepository.removeItem(cartItemId);
    return { success: true, data: item };
  } catch (error) {
    return { success: false, error: 'Failed to remove item from cart' };
  }
}

/**
 * Merge a guest (session-based) cart into a user's cart after login.
 * Items with the same productId+color+size are combined (quantities summed).
 */
export async function mergeGuestCartToUser(
  sessionId: string,
  userId: string,
): Promise<ServerActionResponse<CartSummary | null>> {
  try {
    // Find guest cart
    const guestCart = await CartRepository.findByUserOrSession(null, sessionId);
    if (!guestCart) {
      // No guest cart to merge — just return the user's current cart
      const summary = await CartRepository.getCartSummary(userId, null);
      return { success: true, data: summary as any };
    }

    // Find or create user cart
    const userCart = await CartRepository.findOrCreate({ userId });

    // Get all items from the guest cart
    const guestItems = await CartRepository.getCartItems(guestCart.id);

    // Move each item to the user's cart
    for (const row of guestItems) {
      const { cart_items } = row;
      if (cart_items) {
        await CartRepository.addItem(userCart.id, {
          productId: cart_items.productId,
          color: cart_items.color,
          size: cart_items.size,
          quantity: cart_items.quantity,
        });
      }
    }

    // Clear the guest cart
    await CartRepository.clearCart(guestCart.id);

    // Return the merged cart summary
    const summary = await CartRepository.getCartSummary(userId, null);
    return { success: true, data: summary as any };
  } catch (error) {
    return { success: false, error: 'Failed to merge guest cart' };
  }
}

/**
 * Get the cart summary (subtotal, shipping estimate, total).
 */
export async function getCartSummary(
  userId?: string | null,
  sessionId?: string | null,
): Promise<ServerActionResponse<CartSummary | null>> {
  try {
    const summary = await CartRepository.getCartSummary(userId, sessionId);
    if (!summary) {
      return { success: true, data: null };
    }

    // Calculate shipping estimate (free for orders over PKR 5,000)
    const SHIPPING_THRESHOLD = 5000;
    const shippingEstimate = summary.subtotal >= SHIPPING_THRESHOLD ? 0 : 250;
    const total = summary.subtotal + shippingEstimate;

    return {
      success: true,
      data: {
        ...summary,
        // Append computed fields
        ...({ shippingEstimate, total } as any),
      } as any,
    };
  } catch (error) {
    return { success: false, error: 'Failed to get cart summary' };
  }
}
