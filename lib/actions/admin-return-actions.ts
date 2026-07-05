'use server';

import { revalidatePath } from 'next/cache';
import { ReturnRepository } from '@/lib/repositories';
import { approveReturn, rejectReturn } from '@/services/return-service';
import type { ServerActionResponse, AdminTableFilters, PaginatedResponse } from '@/lib/types';
import type { ReturnRequest } from '@/lib/schema';

/**
 * Get paginated return requests for the admin returns page.
 */
export async function getReturns(
  filters: AdminTableFilters & { status?: string } = {}
): Promise<ServerActionResponse<PaginatedResponse<ReturnRequest>>> {
  try {
    const result = await ReturnRepository.findAll(filters);
    return { success: true, data: result };
  } catch (error) {
    return { success: false, error: 'Failed to fetch returns' };
  }
}

/**
 * Approve a return request.
 */
export async function approveReturnAction(
  returnId: number,
  adminNote?: string | null
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    const result = await approveReturn(returnId, adminNote);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to approve return' };
    }

    revalidatePath('/admin/returns');

    return { success: true, data: result.data! };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to approve return';
    return { success: false, error: message };
  }
}

/**
 * Reject a return request.
 */
export async function rejectReturnAction(
  returnId: number,
  adminNote: string
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    const result = await rejectReturn(returnId, adminNote);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to reject return' };
    }

    revalidatePath('/admin/returns');

    return { success: true, data: result.data! };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to reject return';
    return { success: false, error: message };
  }
}
