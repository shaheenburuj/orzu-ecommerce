// ── Deal Service ──────────────────────────────────────────────────────
//
// Business logic for promotional deals: retrieval, discount calculation,
// and expiry management.

import { DealRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { Deal } from '@/lib/schema';
import { DealType } from '@/lib/types';

/**
 * Get all currently active deals that haven't expired yet.
 */
export async function getActiveDeals(): Promise<ServerActionResponse<Deal[]>> {
  try {
    const deals = await DealRepository.findActive();
    return { success: true, data: deals };
  } catch (error) {
    return { success: false, error: 'Failed to fetch active deals' };
  }
}

/**
 * Get a single deal by its primary key.
 */
export async function getDealById(
  id: number,
): Promise<ServerActionResponse<Deal>> {
  try {
    const deal = await DealRepository.findById(id);
    if (!deal) {
      return { success: false, error: 'Deal not found' };
    }
    return { success: true, data: deal };
  } catch (error) {
    return { success: false, error: 'Failed to fetch deal' };
  }
}

/**
 * Calculate the discounted price for a product given a deal.
 *
 * Rules:
 *   - percentage: price - (price * discountValue / 100)
 *   - fixed: price - discountValue (floor at 0)
 *   - flash_sale: same as percentage
 *   - bundle: returns the original price (bundle deals apply at checkout)
 *
 * If the product price is below the deal's minimum purchase threshold,
 * the original price is returned unchanged.
 */
export async function calculateDiscount(
  deal: Deal,
  productPrice: number,
): Promise<ServerActionResponse<{ originalPrice: number; discountedPrice: number; discountAmount: number }>> {
  try {
    // Check minimum purchase requirement
    if (deal.minPurchase && productPrice < deal.minPurchase) {
      return {
        success: true,
        data: {
          originalPrice: productPrice,
          discountedPrice: productPrice,
          discountAmount: 0,
        },
      };
    }

    let discountedPrice = productPrice;

    switch (deal.type) {
      case DealType.Percentage:
      case DealType.FlashSale:
        discountedPrice = Math.round(
          productPrice - (productPrice * deal.discountValue) / 100,
        );
        break;

      case DealType.Fixed:
        discountedPrice = Math.max(0, productPrice - deal.discountValue);
        break;

      case DealType.Bundle:
        // Bundle deals don't change individual product prices
        discountedPrice = productPrice;
        break;

      default:
        discountedPrice = productPrice;
    }

    const discountAmount = productPrice - discountedPrice;

    return {
      success: true,
      data: {
        originalPrice: productPrice,
        discountedPrice,
        discountAmount,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to calculate discount' };
  }
}

/**
 * Check all active deals and deactivate any that have expired.
 * Returns the count of deals that were deactivated.
 */
export async function checkExpiredDeals(): Promise<ServerActionResponse<number>> {
  try {
    const expiredDeals = await DealRepository.findExpired();
    let deactivatedCount = 0;

    for (const deal of expiredDeals) {
      if (deal.isActive) {
        await DealRepository.update(deal.id, { isActive: false });
        deactivatedCount++;
      }
    }

    return { success: true, data: deactivatedCount };
  } catch (error) {
    return { success: false, error: 'Failed to check expired deals' };
  }
}
