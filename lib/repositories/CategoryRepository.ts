import { db, schema } from '../db';
import { eq, asc, isNull, and } from 'drizzle-orm';
import type { NewCategory } from '../schema';

export const CategoryRepository = {
  /**
   * Get all categories ordered by sortOrder ascending.
   */
  async findAll() {
    return db
      .select()
      .from(schema.categories)
      .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  },

  /**
   * Find a single category by its primary key.
   */
  async findById(id: number) {
    const rows = await db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Find a single category by its URL slug.
   */
  async findBySlug(slug: string) {
    const rows = await db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.slug, slug))
      .limit(1);
    return rows[0] ?? null;
  },

  /**
   * Get child (sub) categories for a given parent ID.
   */
  async findChildren(parentId: number) {
    return db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.parentId, parentId))
      .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  },

  /**
   * Create a new category.
   */
  async create(data: NewCategory) {
    const [category] = await db
      .insert(schema.categories)
      .values(data)
      .returning();
    return category;
  },

  /**
   * Update an existing category.
   */
  async update(id: number, data: Partial<NewCategory>) {
    const [category] = await db
      .update(schema.categories)
      .set(data)
      .where(eq(schema.categories.id, id))
      .returning();
    return category ?? null;
  },

  /**
   * Delete a category by its primary key.
   */
  async remove(id: number) {
    const [category] = await db
      .delete(schema.categories)
      .where(eq(schema.categories.id, id))
      .returning();
    return category ?? null;
  },

  /**
   * Get root-level categories (those without a parent).
   */
  async findRoots() {
    return db
      .select()
      .from(schema.categories)
      .where(isNull(schema.categories.parentId))
      .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  },
};
