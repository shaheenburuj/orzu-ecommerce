'use server';

import { db, schema } from '@/lib/db';
import { eq, count, sql, isNull } from 'drizzle-orm';
import { CategoryRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';
import type { Category } from '@/lib/schema';

/**
 * Get all categories for admin dropdowns (minimal fields).
 */
export async function getAdminCategories(): Promise<
  ServerActionResponse<Pick<Category, 'id' | 'name' | 'slug'>[]>
> {
  try {
    const categories = await CategoryRepository.findAll();
    return {
      success: true,
      data: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch categories' };
  }
}

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  parentName: string | null;
  productCount: number;
  sortOrder: number;
}

/**
 * Get all categories with product counts and parent names.
 */
export async function getCategoriesWithCounts(): Promise<
  ServerActionResponse<CategoryRow[]>
> {
  try {
    const all = await CategoryRepository.findAll();

    // Get product counts per category
    const counts = await db
      .select({
        categoryId: schema.products.categoryId,
        productCount: count(),
      })
      .from(schema.products)
      .groupBy(schema.products.categoryId);

    const countMap = new Map<number, number>();
    for (const row of counts) {
      if (row.categoryId !== null) {
        countMap.set(row.categoryId, row.productCount);
      }
    }

    // Build a quick lookup for parent names
    const categoryMap = new Map<number, Category>();
    for (const c of all) {
      categoryMap.set(c.id, c);
    }

    const rows: CategoryRow[] = all.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      parentName: c.parentId ? (categoryMap.get(c.parentId)?.name ?? null) : null,
      productCount: countMap.get(c.id) ?? 0,
      sortOrder: c.sortOrder,
    }));

    return { success: true, data: rows };
  } catch (error) {
    return { success: false, error: 'Failed to fetch categories with counts' };
  }
}
