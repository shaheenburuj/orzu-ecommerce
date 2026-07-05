// ── Newsletter Service ────────────────────────────────────────────────
//
// Business logic for newsletter subscription management: subscribe,
// unsubscribe, and subscriber listing.

import { NewsletterRepository } from '@/lib/repositories';
import { newsletterSchema } from '@/lib/validations';
import type { ServerActionResponse } from '@/lib/types';
import type { NewsletterSubscriber } from '@/lib/schema';

/**
 * Subscribe an email address to the newsletter.
 * Validates with `newsletterSchema`. If the email was previously
 * unsubscribed, it will be re-activated.
 */
export async function subscribe(
  data: unknown,
): Promise<ServerActionResponse<NewsletterSubscriber>> {
  try {
    const parsed = newsletterSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { email } = parsed.data;

    // Check if already subscribed
    const existing = await NewsletterRepository.isSubscribed(email);
    if (existing) {
      return {
        success: false,
        error: 'This email is already subscribed to the newsletter',
      };
    }

    const subscriber = await NewsletterRepository.subscribe(email);
    return { success: true, data: subscriber };
  } catch (error) {
    return { success: false, error: 'Failed to subscribe' };
  }
}

/**
 * Unsubscribe an email address from the newsletter (soft deactivation).
 * Validates with `newsletterSchema`.
 */
export async function unsubscribe(
  data: unknown,
): Promise<ServerActionResponse<NewsletterSubscriber | null>> {
  try {
    const parsed = newsletterSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { email } = parsed.data;

    const subscriber = await NewsletterRepository.unsubscribe(email);
    if (!subscriber) {
      return {
        success: false,
        error: 'Email not found in our subscription list',
      };
    }

    return { success: true, data: subscriber };
  } catch (error) {
    return { success: false, error: 'Failed to unsubscribe' };
  }
}

/**
 * Get all active newsletter subscribers.
 */
export async function getSubscribers(): Promise<
  ServerActionResponse<NewsletterSubscriber[]>
> {
  try {
    const subscribers = await NewsletterRepository.findAll(true);
    return { success: true, data: subscribers };
  } catch (error) {
    return { success: false, error: 'Failed to fetch subscribers' };
  }
}

/**
 * Check if an email is currently subscribed to the newsletter.
 */
export async function isSubscribed(
  email: string,
): Promise<ServerActionResponse<boolean>> {
  try {
    const subscriber = await NewsletterRepository.isSubscribed(email);
    return { success: true, data: subscriber !== null };
  } catch (error) {
    return { success: false, error: 'Failed to check subscription status' };
  }
}
