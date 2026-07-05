'use server';

import { NewsletterRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { NewsletterSubscriber } from '@/lib/schema';

/**
 * Get all newsletter subscribers (both active and inactive).
 */
export async function getNewsletterSubscribers(): Promise<
  ServerActionResponse<NewsletterSubscriber[]>
> {
  try {
    const subscribers = await NewsletterRepository.findAll(false);
    return { success: true, data: subscribers };
  } catch (error) {
    return { success: false, error: 'Failed to fetch subscribers' };
  }
}
