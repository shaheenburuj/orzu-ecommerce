'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';
import { auth } from '@/lib/auth';
import {
  addToCart,
  updateCartItem,
  removeFromCart,
  getOrCreateCart,
} from '@/services/cart-service';
import { CartRepository, ProductRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { Cart } from '@/lib/schema';

// ── Cart item shape returned to the client ────────────────────────────

export interface CartItemClient {
  id: number;                       // cart_items.id
  cartId: string;
  productId: number;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number | null;
  color: string | null;
  size: string | null;
  quantity: number;
  stock: number;
}

interface CartWithItems {
  cartId: string;
  items: CartItemClient[];
  itemCount: number;
  subtotal: number;
}

function toClientItem(row: { cart_items: any; products: any }): CartItemClient | null {
  const ci = row.cart_items;
  const p = row.products;
  if (!ci) return null;
  return {
    id: ci.id,
    cartId: ci.cartId,
    productId: ci.productId,
    name: p?.name ?? 'Unknown Product',
    slug: p?.slug ?? '',
    image: (p as any)?.image ?? '',
    price: p?.price ?? 0,
    discountPrice: p?.discountPrice ?? null,
    color: ci.color ?? null,
    size: ci.size ?? null,
    quantity: ci.quantity,
    stock: p?.stock ?? 0,
  };
}

/**
 * Get or create a session cookie for guest users.
 */
export async function ensureSessionAction(): Promise<ServerActionResponse<{ sessionId: string }>> {
  try {
    const cookieStore = await cookies();
    const existing = cookieStore.get('orzu-session');
    if (existing?.value) {
      return { success: true, data: { sessionId: existing.value } };
    }
    const sessionId = uuidv4();
    cookieStore.set('orzu-session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });
    return { success: true, data: { sessionId } };
  } catch (error) {
    return { success: false, error: 'Failed to create session' };
  }
}

/**
 * Get or create a cart for the current user/session and return
 * the cart ID and items in client-friendly format.
 */
export async function getOrCreateCartAction(
  userId?: string | null,
  sessionId?: string | null,
): Promise<ServerActionResponse<CartWithItems>> {
  try {
    const result = await getOrCreateCart(userId, sessionId);
    if (!result.success || !result.data) {
      return { success: false, error: result.error ?? 'Failed to get cart' };
    }

    const cart = result.data;
    const rows = await CartRepository.getCartItems(cart.id);
    const items: CartItemClient[] = rows
      .map((r) => toClientItem(r))
      .filter((i): i is CartItemClient => i !== null);

    let itemCount = 0;
    let subtotal = 0;
    for (const item of items) {
      itemCount += item.quantity;
      const unitPrice = item.discountPrice ?? item.price;
      subtotal += unitPrice * item.quantity;
    }

    return {
      success: true,
      data: { cartId: cart.id, items, itemCount, subtotal },
    };
  } catch (error) {
    return { success: false, error: 'Failed to get cart' };
  }
}

/**
 * Fetch the full cart data (items, summary) for a given cartId.
 */
export async function getCartAction(
  cartId: string,
): Promise<ServerActionResponse<CartWithItems>> {
  try {
    const rows = await CartRepository.getCartItems(cartId);
    const items: CartItemClient[] = rows
      .map((r) => toClientItem(r))
      .filter((i): i is CartItemClient => i !== null);

    let itemCount = 0;
    let subtotal = 0;
    for (const item of items) {
      itemCount += item.quantity;
      const unitPrice = item.discountPrice ?? item.price;
      subtotal += unitPrice * item.quantity;
    }

    return { success: true, data: { cartId, items, itemCount, subtotal } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch cart' };
  }
}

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
 * Get the current cart (create one if needed) by reading the session
 * cookie and auth session server-side.  Returns the cart with items.
 *
 * This is the main "fetch my cart" action called from client components
 * on mount — no params needed.
 */
export async function getMyCartAction(): Promise<ServerActionResponse<CartWithItems>> {
  try {
    const cookieStore = await cookies();
    let sessionId = cookieStore.get('orzu-session')?.value;
    if (!sessionId) {
      sessionId = uuidv4();
      cookieStore.set('orzu-session', sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30,
        path: '/',
      });
    }

    const userSession = await auth();
    const userId = userSession?.user?.id;

    const result = await getOrCreateCart(userId, sessionId);
    if (!result.success || !result.data) {
      return { success: false, error: result.error ?? 'Failed to get cart' };
    }

    const cart = result.data;
    const rows = await CartRepository.getCartItems(cart.id);
    const items: CartItemClient[] = rows
      .map((r) => toClientItem(r))
      .filter((i): i is CartItemClient => i !== null);

    let itemCount = 0;
    let subtotal = 0;
    for (const item of items) {
      itemCount += item.quantity;
      const unitPrice = item.discountPrice ?? item.price;
      subtotal += unitPrice * item.quantity;
    }

    return {
      success: true,
      data: { cartId: cart.id, items, itemCount, subtotal },
    };
  } catch (error) {
    return { success: false, error: 'Failed to get cart' };
  }
}

/**
 * Get only the cart item count — lightweight, for the Header badge.
 */
export async function getCartCountAction(): Promise<ServerActionResponse<{ count: number }>> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('orzu-session')?.value;

    const userSession = await auth();
    const userId = userSession?.user?.id;

    const result = await getOrCreateCart(userId, sessionId ?? null);
    if (!result.success || !result.data) {
      return { success: true, data: { count: 0 } };
    }

    const rows = await CartRepository.getCartItems(result.data.id);
    const count = rows.reduce((sum, r) => sum + (r.cart_items?.quantity ?? 0), 0);
    return { success: true, data: { count } };
  } catch {
    return { success: true, data: { count: 0 } };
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
