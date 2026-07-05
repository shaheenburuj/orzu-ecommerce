import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';

export const NewsletterRepository = {
  /**
   * Subscribe an email address to the newsletter.
   * If the email already exists (even inactive), re-activate it
   * rather than creating a duplicate.
   */
  async subscribe(email: string) {
    const existing = await db
      .select()
      .from(schema.newsletterSubscribers)
      .where(eq(schema.newsletterSubscribers.email, email))
      .limit(1);

    if (existing[0]) {
      if (existing[0].isActive) return existing[0];

      const [subscriber] = await db
        .update(schema.newsletterSubscribers)
        .set({ isActive: true })
        .where(eq(schema.newsletterSubscribers.id, existing[0].id))
        .returning();
      return subscriber;
    }

    const [subscriber] = await db
      .insert(schema.newsletterSubscribers)
      .values({ email })
      .returning();
    return subscriber;
  },

  /**
   * Unsubscribe (soft-deactivate) an email address.
   */
  async unsubscribe(email: string) {
    const [subscriber] = await db
      .update(schema.newsletterSubscribers)
      .set({ isActive: false })
      .where(eq(schema.newsletterSubscribers.email, email))
      .returning();
    return subscriber ?? null;
  },

  /**
   * Get all newsletter subscribers (optionally only active ones).
   */
  async findAll(activeOnly = true) {
    const conditions = activeOnly
      ? eq(schema.newsletterSubscribers.isActive, true)
      : undefined;

    return db
      .select()
      .from(schema.newsletterSubscribers)
      .where(conditions)
      .orderBy(schema.newsletterSubscribers.subscribedAt);
  },

  /**
   * Check whether an email is currently subscribed.
   */
  async isSubscribed(email: string) {
    const rows = await db
      .select()
      .from(schema.newsletterSubscribers)
      .where(
        and(
          eq(schema.newsletterSubscribers.email, email),
          eq(schema.newsletterSubscribers.isActive, true),
        ),
      )
      .limit(1);
    return rows[0] ?? null;
  },
};
