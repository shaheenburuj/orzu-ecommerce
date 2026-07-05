// ── Wishlist Service ──────────────────────────────────────────────────
//
// Business logic for customer wishlist management: toggle, retrieval,
// and membership checks.

import { WishlistRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { WishlistItem } from '@/lib/schema';

/**
 * Toggle a product in the user's wishlist.
 * If the product is already wishlisted, remove it; otherwise add it.
 * Returns the wishlist item (if added) or null (if removed).
 */
export async function toggleWishlist(
  userId: string,
  productId: number,
): Promise<
  ServerActionResponse<{ action: 'added' | 'removed'; item: WishlistItem | null }>
> {
  try {
    const existing = await WishlistRepository.isWishlisted(userId, productId);

    if (existing) {
      const removed = await WishlistRepository.removeItem(userId, productId);
      return { success: true, data: { action: 'removed', item: removed } };
    }

    const added = await WishlistRepository.addItem(userId, productId);
    return { success: true, data: { action: 'added', item: added } };
  } catch (error) {
    return { success: false, error: 'Failed to toggle wishlist' };
  }
}

/**
 * Get all wishlist items for a user, joined with product data.
 */
export async function getUserWishlist(
  userId: string,
): Promise<
  ServerActionResponse<
    Array<{
      wishlist_items: WishlistItem;
      products: any;
    }>
  >
> {
  try {
    const items = await WishlistRepository.findByUser(userId);
    return { success: true, data: items as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch wishlist' };
  }
}

/**
 * Check if a specific product is in the user's wishlist.
 * Returns the wishlist item if present, or null otherwise.
 */
export async function isInWishlist(
  userId: string,
  productId: number,
): Promise<ServerActionResponse<boolean>> {
  try {
    const item = await WishlistRepository.isWishlisted(userId, productId);
    return { success: true, data: item !== null };
  } catch (error) {
    return { success: false, error: 'Failed to check wishlist status' };
  }
}
