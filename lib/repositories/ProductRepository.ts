import { db, schema } from '../db';
import {
  eq,
  and,
  or,
  like,
  gte,
  lte,
  desc,
  asc,
  sql,
  count,
  inArray,
} from 'drizzle-orm';
import type { PaginatedResponse, ProductFilters } from '../types';
import type {
  NewProduct,
  NewProductImage,
  NewProductColor,
  NewProductSize,
} from '../schema';

export const ProductRepository = {
  /**
   * Get paginated, filtered, and sorted products.
   *
   * Supports: category slug, text search, price range, colour, size,
   * material, sorting (popularity / price_asc / price_desc / newest),
   * and pagination.
   */
  async findAll(
    filters: ProductFilters = {},
  ): Promise<PaginatedResponse<schema.Product>> {
    const page = filters.page ?? 1;
    const limit = filters.limit ?? 20;
    const offset = (page - 1) * limit;

    // ── Resolve colour/size filters to product IDs first ──────────
    let colorProductIds: number[] | undefined;
    let sizeProductIds: number[] | undefined;

    if (filters.color) {
      const rows = await db
        .select({ productId: schema.productColors.productId })
        .from(schema.productColors)
        .where(eq(schema.productColors.hexCode, filters.color));
      colorProductIds = rows.map((r) => r.productId);
    }

    if (filters.size) {
      const rows = await db
        .select({ productId: schema.productSizes.productId })
        .from(schema.productSizes)
        .where(eq(schema.productSizes.name, filters.size));
      sizeProductIds = rows.map((r) => r.productId);
    }

    // ── Category slug → categoryId ────────────────────────────────
    let categoryId: number | undefined;
    if (filters.category) {
      const [cat] = await db
        .select({ id: schema.categories.id })
        .from(schema.categories)
        .where(eq(schema.categories.slug, filters.category))
        .limit(1);
      categoryId = cat?.id;
    }

    // ── Build dynamic WHERE conditions ────────────────────────────
    const conditions: ReturnType<typeof and>[] = [];

    if (categoryId !== undefined) {
      conditions.push(eq(schema.products.categoryId, categoryId));
    }

    if (filters.q) {
      const pattern = `%${filters.q}%`;
      conditions.push(
        or(
          like(schema.products.name, pattern),
          sql`COALESCE(${schema.products.description}, '') LIKE ${pattern}`,
          sql`COALESCE(${schema.products.tags}, '') LIKE ${pattern}`,
        )!,
      );
    }

    if (filters.minPrice !== undefined) {
      conditions.push(gte(schema.products.price, filters.minPrice));
    }

    if (filters.maxPrice !== undefined) {
      conditions.push(lte(schema.products.price, filters.maxPrice));
    }

    if (filters.material) {
      conditions.push(eq(schema.products.material, filters.material));
    }

    if (colorProductIds !== undefined) {
      if (colorProductIds.length === 0) {
        return { data: [], total: 0, page, limit, totalPages: 0 };
      }
      conditions.push(inArray(schema.products.id, colorProductIds));
    }

    if (sizeProductIds !== undefined) {
      if (sizeProductIds.length === 0) {
        return { data: [], total: 0, page, limit, totalPages: 0 };
      }
      conditions.push(inArray(schema.products.id, sizeProductIds));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // ── Total count ───────────────────────────────────────────────
    const [countResult] = await db
      .select({ total: count() })
      .from(schema.products)
      .where(whereClause);
    const total = countResult?.total ?? 0;

    // ── Ordering ──────────────────────────────────────────────────
    let orderBy: any[];
    switch (filters.sort) {
      case 'price_asc':
        orderBy = [asc(schema.products.price)];
        break;
      case 'price_desc':
        orderBy = [desc(schema.products.price)];
        break;
      case 'newest':
        orderBy = [desc(schema.products.createdAt)];
        break;
      case 'popularity':
      default:
        orderBy = [desc(schema.products.isTrending), desc(schema.products.createdAt)];
        break;
    }

    // ── Data ──────────────────────────────────────────────────────
    const data = await db
      .select()
      .from(schema.products)
      .where(whereClause)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset);

    // ── Batch-load images, colours, and sizes for returned products ─
    const ids = data.map((p) => p.id);
    let imagesMap: Record<number, typeof schema.productImages.$inferSelect[]> = {};
    let colorsMap: Record<number, typeof schema.productColors.$inferSelect[]> = {};
    let sizesMap: Record<number, typeof schema.productSizes.$inferSelect[]> = {};

    if (ids.length > 0) {
      const [allImages, allColors, allSizes] = await Promise.all([
        db
          .select()
          .from(schema.productImages)
          .where(inArray(schema.productImages.productId, ids))
          .orderBy(asc(schema.productImages.sortOrder)),
        db
          .select()
          .from(schema.productColors)
          .where(inArray(schema.productColors.productId, ids)),
        db
          .select()
          .from(schema.productSizes)
          .where(inArray(schema.productSizes.productId, ids)),
      ]);

      imagesMap = {};
      for (const img of allImages) {
        if (!imagesMap[img.productId]) imagesMap[img.productId] = [];
        imagesMap[img.productId].push(img);
      }

      colorsMap = {};
      for (const c of allColors) {
        if (!colorsMap[c.productId]) colorsMap[c.productId] = [];
        colorsMap[c.productId].push(c);
      }

      sizesMap = {};
      for (const s of allSizes) {
        if (!sizesMap[s.productId]) sizesMap[s.productId] = [];
        sizesMap[s.productId].push(s);
      }
    }

    const enriched = data.map((p) => ({
      ...p,
      images: imagesMap[p.id] || [],
      colors: colorsMap[p.id] || [],
      sizes: sizesMap[p.id] || [],
    }));

    return {
      data: enriched,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Find a single product by primary key, including its images,
   * colours, and sizes.
   */
  async findById(id: number) {
    const [product] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.id, id))
      .limit(1);
    if (!product) return null;

    const [images, colors, sizes] = await Promise.all([
      db
        .select()
        .from(schema.productImages)
        .where(eq(schema.productImages.productId, id))
        .orderBy(asc(schema.productImages.sortOrder)),
      db
        .select()
        .from(schema.productColors)
        .where(eq(schema.productColors.productId, id)),
      db
        .select()
        .from(schema.productSizes)
        .where(eq(schema.productSizes.productId, id)),
    ]);

    return { ...product, images, colors, sizes };
  },

  /**
   * Find a single product by its URL slug, including images,
   * colours, and sizes.
   */
  async findBySlug(slug: string) {
    const [product] = await db
      .select()
      .from(schema.products)
      .where(eq(schema.products.slug, slug))
      .limit(1);
    if (!product) return null;

    const [images, colors, sizes] = await Promise.all([
      db
        .select()
        .from(schema.productImages)
        .where(eq(schema.productImages.productId, product.id))
        .orderBy(asc(schema.productImages.sortOrder)),
      db
        .select()
        .from(schema.productColors)
        .where(eq(schema.productColors.productId, product.id)),
      db
        .select()
        .from(schema.productSizes)
        .where(eq(schema.productSizes.productId, product.id)),
    ]);

    return { ...product, images, colors, sizes };
  },

  /**
   * Get all products in a given category (by slug).
   */
  async findByCategory(categorySlug: string) {
    const [cat] = await db
      .select()
      .from(schema.categories)
      .where(eq(schema.categories.slug, categorySlug))
      .limit(1);
    if (!cat) return [];

    return db
      .select()
      .from(schema.products)
      .where(
        and(
          eq(schema.products.categoryId, cat.id),
          eq(schema.products.status, 'active'),
        ),
      )
      .orderBy(desc(schema.products.createdAt));
  },

  /**
   * Full-text like search on product name and description.
   */
  async searchByName(q: string) {
    const pattern = `%${q}%`;
    return db
      .select()
      .from(schema.products)
      .where(
        and(
          or(
            like(schema.products.name, pattern),
            sql`COALESCE(${schema.products.description}, '') LIKE ${pattern}`,
            sql`COALESCE(${schema.products.tags}, '') LIKE ${pattern}`,
          )!,
          eq(schema.products.status, 'active'),
        ),
      )
      .orderBy(desc(schema.products.createdAt))
      .limit(20);
  },

  /**
   * Create a product with its images, colours, and sizes in a single
   * transaction.
   */
  async create(data: {
    product: NewProduct;
    images: Omit<NewProductImage, 'productId'>[];
    colors: Omit<NewProductColor, 'productId'>[];
    sizes: Omit<NewProductSize, 'productId'>[];
  }) {
    return db.transaction(async (tx) => {
      const [product] = await tx
        .insert(schema.products)
        .values(data.product)
        .returning();

      if (data.images.length > 0) {
        await tx
          .insert(schema.productImages)
          .values(
            data.images.map((img) => ({ ...img, productId: product.id })),
          );
      }

      if (data.colors.length > 0) {
        await tx
          .insert(schema.productColors)
          .values(
            data.colors.map((c) => ({ ...c, productId: product.id })),
          );
      }

      if (data.sizes.length > 0) {
        await tx
          .insert(schema.productSizes)
          .values(
            data.sizes.map((s) => ({ ...s, productId: product.id })),
          );
      }

      return product;
    });
  },

  /**
   * Update a product and replace its images, colours, and sizes.
   *
   * Note: existing images/colors/sizes are deleted and re-inserted
   * inside a transaction so the product is always in a consistent
   * state.
   */
  async update(
    id: number,
    data: {
      product: Partial<NewProduct>;
      images?: Omit<NewProductImage, 'productId'>[];
      colors?: Omit<NewProductColor, 'productId'>[];
      sizes?: Omit<NewProductSize, 'productId'>[];
    },
  ) {
    return db.transaction(async (tx) => {
      const [product] = await tx
        .update(schema.products)
        .set(data.product)
        .where(eq(schema.products.id, id))
        .returning();

      if (!product) return null;

      if (data.images !== undefined) {
        await tx
          .delete(schema.productImages)
          .where(eq(schema.productImages.productId, id));
        if (data.images.length > 0) {
          await tx
            .insert(schema.productImages)
            .values(data.images.map((img) => ({ ...img, productId: id })));
        }
      }

      if (data.colors !== undefined) {
        await tx
          .delete(schema.productColors)
          .where(eq(schema.productColors.productId, id));
        if (data.colors.length > 0) {
          await tx
            .insert(schema.productColors)
            .values(data.colors.map((c) => ({ ...c, productId: id })));
        }
      }

      if (data.sizes !== undefined) {
        await tx
          .delete(schema.productSizes)
          .where(eq(schema.productSizes.productId, id));
        if (data.sizes.length > 0) {
          await tx
            .insert(schema.productSizes)
            .values(data.sizes.map((s) => ({ ...s, productId: id })));
        }
      }

      return product;
    });
  },

  /**
   * Delete a product by its primary key.
   */
  async remove(id: number) {
    const [product] = await db
      .delete(schema.products)
      .where(eq(schema.products.id, id))
      .returning();
    return product ?? null;
  },

  /**
   * Atomically adjust stock for a product. `quantity` can be positive
   * (restock) or negative (sale).
   */
  async updateStock(id: number, quantity: number) {
    const [product] = await db
      .update(schema.products)
      .set({
        stock: sql`${schema.products.stock} + ${quantity}`,
      })
      .where(eq(schema.products.id, id))
      .returning();
    return product ?? null;
  },
};
