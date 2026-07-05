'use server';

import { revalidatePath } from 'next/cache';
import { subscribe } from '@/services/newsletter-service';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Subscribe an email address to the newsletter via the newsletter service.
 * Validates with the shared `newsletterSchema`.
 */
export async function subscribeNewsletterAction(
  _prevState: ServerActionResponse<null> | null,
  formData: FormData,
): Promise<ServerActionResponse<null>> {
  const email = formData.get('email') as string;

  try {
    const result = await subscribe({ email });

    if (!result.success) {
      return {
        success: false,
        error: result.error ?? 'Failed to subscribe. Please try again.',
      };
    }

    revalidatePath('/');
    return { success: true, data: null };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Something went wrong. Please try again.';
    return { success: false, error: message };
  }
}
