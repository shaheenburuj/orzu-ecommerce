'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { WishlistRepository } from '@/lib/repositories';
import { db, schema } from '@/lib/db';
import { eq, and, count, desc } from 'drizzle-orm';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Wishlist item returned to the client, joined with product data.
 */
export interface WishlistItemClient {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  productPrice: number;
  productDiscountPrice: number | null;
  productImage: string | null;
  productColor: string | null;
  productSize: string | null;
  productStock: number;
  createdAt: Date;
}

/**
 * Get all wishlist items for the currently authenticated user.
 * Returns items joined with product information.
 */
export async function getMyWishlistAction(): Promise<
  ServerActionResponse<{
    items: WishlistItemClient[];
    count: number;
  }>
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const rows = await db
      .select({
        id: schema.wishlistItems.id,
        productId: schema.wishlistItems.productId,
        productName: schema.products.name,
        productSlug: schema.products.slug,
        productPrice: schema.products.price,
        productDiscountPrice: schema.products.discountPrice,
        productStock: schema.products.stock,
        createdAt: schema.wishlistItems.createdAt,
      })
      .from(schema.wishlistItems)
      .leftJoin(
        schema.products,
        eq(schema.wishlistItems.productId, schema.products.id),
      )
      .where(eq(schema.wishlistItems.userId, session.user.id))
      .orderBy(desc(schema.wishlistItems.createdAt));

    const items: WishlistItemClient[] = rows.map((row) => ({
      id: row.id,
      productId: row.productId,
      productName: row.productName ?? 'Unknown Product',
      productSlug: row.productSlug ?? '',
      productPrice: row.productPrice ?? 0,
      productDiscountPrice: row.productDiscountPrice ?? null,
      productImage: null, // Will be fetched below
      productColor: null,
      productSize: null,
      productStock: row.productStock ?? 0,
      createdAt: row.createdAt,
    }));

    // Fetch product images for each wishlist item
    const productIds = items.map((i) => i.productId);
    if (productIds.length > 0) {
      const images = await db
        .select()
        .from(schema.productImages)
        .where(eq(schema.productImages.productId, productIds[0]))
        .orderBy(schema.productImages.sortOrder)
        .limit(1);

      // Create a map of productId -> first image
      const imageMap = new Map<number, string>();

      for (const pid of productIds) {
        const productImages = await db
          .select()
          .from(schema.productImages)
          .where(eq(schema.productImages.productId, pid))
          .orderBy(schema.productImages.sortOrder)
          .limit(1);
        if (productImages[0]) {
          imageMap.set(pid, productImages[0].url);
        }
      }

      for (const item of items) {
        item.productImage = imageMap.get(item.productId) ?? null;
      }
    }

    return {
      success: true,
      data: { items, count: items.length },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch wishlist' };
  }
}

/**
 * Remove a product from the current user's wishlist.
 */
export async function removeFromWishlistAction(
  productId: number,
): Promise<ServerActionResponse<{ removed: boolean; count: number }>> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const removed = await WishlistRepository.removeItem(session.user.id, productId);

    if (!removed) {
      return { success: false, error: 'Item not found in wishlist' };
    }

    // Get updated count
    const [result] = await db
      .select({ total: count() })
      .from(schema.wishlistItems)
      .where(eq(schema.wishlistItems.userId, session.user.id));

    revalidatePath('/account/wishlist');
    revalidatePath('/account');
    revalidatePath('/products/[slug]', 'page');

    return {
      success: true,
      data: { removed: true, count: result?.total ?? 0 },
    };
  } catch (error) {
    return { success: false, error: 'Failed to remove from wishlist' };
  }
}

/**
 * Clear all wishlist items for the current user.
 */
export async function clearWishlistAction(): Promise<
  ServerActionResponse<{ count: number }>
> {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: 'Not authenticated' };
    }

    const db = (await import('@/lib/db')).db;
    const schema = (await import('@/lib/db')).schema;
    await db
      .delete(schema.wishlistItems)
      .where(eq(schema.wishlistItems.userId, session.user.id));

    revalidatePath('/account/wishlist');
    revalidatePath('/account');

    return { success: true, data: { count: 0 } };
  } catch (error) {
    return { success: false, error: 'Failed to clear wishlist' };
  }
}
