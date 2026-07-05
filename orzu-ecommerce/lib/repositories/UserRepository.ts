import { db, schema } from '../db';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export const UserRepository = {
  /**
   * Find a user by their email address.
   */
  async findByEmail(email: string) {
    const rows = await db
      .select()
      .from(schema.authUsers)
      .where(eq(schema.authUsers.email, email))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Find a user by their primary key.
   */
  async findById(id: string) {
    const rows = await db
      .select()
      .from(schema.authUsers)
      .where(eq(schema.authUsers.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Create a new user.
   */
  async create(data: {
    id?: string;
    name: string;
    email: string;
    phone?: string | null;
    passwordHash: string;
    role?: 'customer' | 'admin';
  }) {
    const id = data.id ?? uuidv4();
    const [user] = await db
      .insert(schema.authUsers)
      .values({
        id,
        name: data.name,
        email: data.email,
        phone: data.phone ?? null,
        passwordHash: data.passwordHash,
        role: data.role ?? 'customer',
      })
      .returning();
    return user;
  },

  /**
   * Update a user's name and/or phone number.
   */
  async updateProfile(id: string, data: { name?: string; phone?: string | null }) {
    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;
    const [user] = await db
      .update(schema.authUsers)
      .set(updateData)
      .where(eq(schema.authUsers.id, id))
      .returning();
    return user ?? null;
  },
};
