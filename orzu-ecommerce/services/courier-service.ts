// ── Courier Service ───────────────────────────────────────────────────
//
// Business logic for courier/tracking assignment and status retrieval.

import { CourierRepository } from '@/lib/repositories';
import { courierAssignmentSchema } from '@/lib/validations';
import type { ServerActionResponse, CourierStatus } from '@/lib/types';
import type { CourierAssignment } from '@/lib/schema';

/**
 * Assign a courier to an order (or update an existing assignment).
 * Validates input with `courierAssignmentSchema`.
 */
export async function assignCourier(
  orderId: string,
  data: unknown,
): Promise<ServerActionResponse<CourierAssignment>> {
  try {
    const parsed = courierAssignmentSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { courierName, trackingId, status } = parsed.data;

    const assignment = await CourierRepository.upsert({
      orderId,
      courierName,
      trackingId,
      status: status as CourierStatus,
    });

    return { success: true, data: assignment };
  } catch (error) {
    return { success: false, error: 'Failed to assign courier' };
  }
}

/**
 * Get the courier assignment and tracking status for an order.
 */
export async function getTrackingStatus(
  orderId: string,
): Promise<ServerActionResponse<CourierAssignment | null>> {
  try {
    const assignment = await CourierRepository.findByOrder(orderId);
    if (!assignment) {
      return { success: true, data: null };
    }
    return { success: true, data: assignment };
  } catch (error) {
    return { success: false, error: 'Failed to fetch tracking status' };
  }
}

/**
 * Update the status of a courier assignment by order ID.
 * Looks up the courier assignment first, then updates by its internal ID.
 */
export async function updateCourierStatus(
  orderId: string,
  status: CourierStatus,
): Promise<ServerActionResponse<CourierAssignment | null>> {
  try {
    const existing = await CourierRepository.findByOrder(orderId);
    if (!existing) {
      return { success: false, error: 'Courier assignment not found' };
    }

    const updated = await CourierRepository.updateStatus(existing.id, status);
    return { success: true, data: updated };
  } catch (error) {
    return { success: false, error: 'Failed to update courier status' };
  }
}
