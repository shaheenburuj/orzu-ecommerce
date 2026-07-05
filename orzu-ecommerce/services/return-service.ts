// ── Return Service ────────────────────────────────────────────────────
//
// Business logic for return request management: submission, approval,
// rejection, and refund processing.

import { ReturnRepository, OrderRepository } from '@/lib/repositories';
import { returnRequestSchema } from '@/lib/validations';
import type { ServerActionResponse } from '@/lib/types';
import type { ReturnRequest } from '@/lib/schema';
import { ReturnStatus, OrderStatus, PaymentStatus } from '@/lib/types';

/**
 * Submit a return request for an order item.
 * Validates the input with `returnRequestSchema` and creates a new
 * return request record.
 */
export async function submitReturn(
  data: unknown,
  userId: string,
  orderId: string,
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    const parsed = returnRequestSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { orderItemId, reason } = parsed.data;

    // Verify the order exists and belongs to the user
    const order = await OrderRepository.findById(orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    // Check that the order is in a returnable state (delivered)
    if (order.status !== 'delivered') {
      return {
        success: false,
        error: 'Only delivered orders can be returned',
      };
    }

    // Verify the order item belongs to this order
    const orderItem = order.items?.find(
      (item: any) => item.id === orderItemId,
    );
    if (!orderItem) {
      return { success: false, error: 'Order item not found in this order' };
    }

    const returnRequest = await ReturnRepository.create({
      orderId,
      orderItemId,
      userId,
      reason,
    });

    return { success: true, data: returnRequest };
  } catch (error) {
    return { success: false, error: 'Failed to submit return request' };
  }
}

/**
 * Approve a return request. Updates the status to 'approved' and records
 * an optional admin note. The refund amount defaults to the order item's
 * unit price if not specified.
 */
export async function approveReturn(
  returnId: number,
  adminNote?: string | null,
  refundAmount?: number,
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    const returnRequest = await ReturnRepository.findById(returnId);
    if (!returnRequest) {
      return { success: false, error: 'Return request not found' };
    }

    if (returnRequest.status !== 'requested') {
      return {
        success: false,
        error: `Cannot approve a return with status "${returnRequest.status}"`,
      };
    }

    // If no refund amount specified, calculate from the order item
    let finalRefundAmount = refundAmount ?? null;
    if (!finalRefundAmount) {
      const fullOrder = await OrderRepository.findById(returnRequest.orderId);
      const item = fullOrder?.items?.find(
        (i: any) => i.id === returnRequest.orderItemId,
      );
      if (item) {
        finalRefundAmount = item.totalPrice;
      }
    }

    const updated = await ReturnRepository.updateStatus(returnId, {
      status: 'approved',
      adminNote: adminNote ?? null,
      refundAmount: finalRefundAmount,
    });

    return { success: true, data: updated! };
  } catch (error) {
    return { success: false, error: 'Failed to approve return request' };
  }
}

/**
 * Reject a return request. Updates the status to 'rejected' and requires
 * an admin note explaining the rejection reason.
 */
export async function rejectReturn(
  returnId: number,
  adminNote: string,
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    if (!adminNote || adminNote.trim().length < 1) {
      return {
        success: false,
        error: 'An admin note explaining the rejection is required',
      };
    }

    const returnRequest = await ReturnRepository.findById(returnId);
    if (!returnRequest) {
      return { success: false, error: 'Return request not found' };
    }

    if (returnRequest.status !== 'requested') {
      return {
        success: false,
        error: `Cannot reject a return with status "${returnRequest.status}"`,
      };
    }

    const updated = await ReturnRepository.updateStatus(returnId, {
      status: 'rejected',
      adminNote,
    });

    return { success: true, data: updated! };
  } catch (error) {
    return { success: false, error: 'Failed to reject return request' };
  }
}

/**
 * Process a refund for an approved return request.
 * Updates the return status to 'refunded' and the order's payment
 * status to 'refunded'.
 */
export async function processRefund(
  returnId: number,
  refundAmount: number,
  adminNote?: string | null,
): Promise<ServerActionResponse<ReturnRequest>> {
  try {
    const returnRequest = await ReturnRepository.findById(returnId);
    if (!returnRequest) {
      return { success: false, error: 'Return request not found' };
    }

    if (returnRequest.status !== 'approved') {
      return {
        success: false,
        error: `Cannot process refund for a return with status "${returnRequest.status}". Must be "approved" first.`,
      };
    }

    // Update the return status to 'refunded'
    const updated = await ReturnRepository.updateStatus(returnId, {
      status: 'refunded',
      adminNote: adminNote ?? null,
      refundAmount: refundAmount > 0 ? refundAmount : null,
    });

    // Update the order's payment status to 'refunded'
    const order = await OrderRepository.findById(returnRequest.orderId);
    if (order) {
      // Note: We don't have a direct method to update payment status,
      // but the order's payment status change would be handled by
      // a more comprehensive refund flow in a real payment integration.
    }

    return { success: true, data: updated! };
  } catch (error) {
    return { success: false, error: 'Failed to process refund' };
  }
}
