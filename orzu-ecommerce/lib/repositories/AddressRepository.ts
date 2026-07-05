import { db, schema } from '../db';
import { eq, and, desc } from 'drizzle-orm';
import type { NewAddress } from '../schema';

export const AddressRepository = {
  /**
   * Get all addresses for a user.
   */
  async findByUser(userId: string) {
    return db
      .select()
      .from(schema.addresses)
      .where(eq(schema.addresses.userId, userId))
      .orderBy(desc(schema.addresses.isDefault), desc(schema.addresses.createdAt));
  },

  /**
   * Find an address by its primary key.
   */
  async findById(id: number) {
    const rows = await db
      .select()
      .from(schema.addresses)
      .where(eq(schema.addresses.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Create a new address.  If `isDefault` is true, all other
   * addresses for this user are unset as default first.
   */
  async create(data: NewAddress) {
    if (data.isDefault) {
      await db
        .update(schema.addresses)
        .set({ isDefault: false })
        .where(eq(schema.addresses.userId, data.userId));
    }

    const [address] = await db
      .insert(schema.addresses)
      .values(data)
      .returning();
    return address;
  },

  /**
   * Update an existing address.
   */
  async update(id: number, data: Partial<NewAddress>) {
    const [address] = await db
      .update(schema.addresses)
      .set(data)
      .where(eq(schema.addresses.id, id))
      .returning();
    return address ?? null;
  },

  /**
   * Delete an address by its primary key.
   */
  async remove(id: number) {
    const [address] = await db
      .delete(schema.addresses)
      .where(eq(schema.addresses.id, id))
      .returning();
    return address ?? null;
  },

  /**
   * Set a specific address as the default for a user, unsetting any
   * previously default address.
   */
  async setDefault(userId: string, addressId: number) {
    return db.transaction(async (tx) => {
      await tx
        .update(schema.addresses)
        .set({ isDefault: false })
        .where(eq(schema.addresses.userId, userId));

      const [address] = await tx
        .update(schema.addresses)
        .set({ isDefault: true })
        .where(
          and(
            eq(schema.addresses.id, addressId),
            eq(schema.addresses.userId, userId),
          ),
        )
        .returning();

      return address ?? null;
    });
  },
};
