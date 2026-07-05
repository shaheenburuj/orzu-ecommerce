'use server';

import { revalidatePath } from 'next/cache';
import { DealRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { Deal, NewDeal } from '@/lib/schema';

/**
 * Get all deals for the admin deals page.
 */
export async function getDeals(): Promise<ServerActionResponse<Deal[]>> {
  try {
    const deals = await DealRepository.findAll();
    return { success: true, data: deals };
  } catch (error) {
    return { success: false, error: 'Failed to fetch deals' };
  }
}

/**
 * Toggle a deal's active status.
 */
export async function toggleDealAction(
  id: number,
  isActive: boolean
): Promise<ServerActionResponse<Deal>> {
  try {
    const deal = await DealRepository.update(id, { isActive });
    if (!deal) {
      return { success: false, error: 'Deal not found' };
    }
    revalidatePath('/admin/deals');
    return { success: true, data: deal };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to toggle deal';
    return { success: false, error: message };
  }
}

/**
 * Create a new deal.
 */
export async function createDealAction(
  data: NewDeal
): Promise<ServerActionResponse<Deal>> {
  try {
    const deal = await DealRepository.create({
      ...data,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
    revalidatePath('/admin/deals');
    return { success: true, data: deal };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create deal';
    return { success: false, error: message };
  }
}
