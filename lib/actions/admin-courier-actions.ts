'use server';

import { revalidatePath } from 'next/cache';
import { assignCourier } from '@/services/courier-service';
import type { ServerActionResponse } from '@/lib/types';
import type { CourierAssignment } from '@/lib/schema';

/**
 * Assign a courier to an order (or update existing assignment).
 */
export async function assignCourierAction(
  orderId: string,
  data: { courierName: string; trackingId: string; status?: string }
): Promise<ServerActionResponse<CourierAssignment>> {
  try {
    const result = await assignCourier(orderId, {
      courierName: data.courierName,
      trackingId: data.trackingId,
      status: data.status ?? 'pending',
    });

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to assign courier' };
    }

    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath('/admin/orders');

    return { success: true, data: result.data! };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to assign courier';
    return { success: false, error: message };
  }
}
