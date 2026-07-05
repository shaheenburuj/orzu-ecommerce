import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getFilteredProducts } from '@/services/product-service';
import { CategoryRepository } from '@/lib/repositories';
import { mapDbProduct } from '@/lib/data-mapper';
import { searchParamsSchema } from '@/lib/validations';
import { db, schema } from '@/lib/db';
import { inArray, count, eq } from 'drizzle-orm';
import ProductsPageClient from './ProductsPageClient';

export const metadata: Metadata = {
  title: 'All Products',
  description: 'Browse our collection of premium ladies bags — handbags, totes, clutches, crossbody bags, and more.',
};

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = 'force-dynamic';

async function getColorOptions() {
  const rows = await db
    .select({
      name: schema.productColors.name,
      hexCode: schema.productColors.hexCode,
    })
    .from(schema.productColors)
    .groupBy(schema.productColors.hexCode, schema.productColors.name)
    .orderBy(schema.productColors.name);

  return rows.map((r) => ({
    name: r.name,
    hexCode: r.hexCode,
    slug: r.hexCode.toLowerCase(),
  }));
}

async function getSizeOptions(): Promise<string[]> {
  const rows = await db
    .select({ name: schema.productSizes.name })
    .from(schema.productSizes)
    .groupBy(schema.productSizes.name)
    .orderBy(schema.productSizes.name);

  return rows.map((r) => r.name);
}

async function getCategoryCounts(): Promise<Map<number, number>> {
  const rows = await db
    .select({
      categoryId: schema.products.categoryId,
      count: count(),
    })
    .from(schema.products)
    .where(eq(schema.products.status, 'active'))
    .groupBy(schema.products.categoryId);

  const map = new Map<number, number>();
  for (const row of rows) {
    if (row.categoryId !== null) {
      map.set(row.categoryId, row.count);
    }
  }
  return map;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;

  // Parse with Zod — coerce numbers, validate enums
  const parsed = searchParamsSchema.safeParse(params);
  if (!parsed.success) {
    // Fall back to defaults on invalid params
    return (
      <Suspense fallback={null}>
        <ProductsPageClient
          products={[]}
          totalItems={0}
          totalPages={0}
          currentPage={1}
          perPage={12}
          heading="All Products"
          filterOptions={{
            categories: [],
            colors: [],
            sizes: [],
            currentCategory: '',
            currentColor: '',
            currentSize: '',
            currentSort: 'popularity',
            currentQ: '',
          }}
        />
      </Suspense>
    );
  }

  const filters = parsed.data;
  const perPage = 12;

  // ── Fetch products (paginated, filtered, sorted) ────────────────
  const result = await getFilteredProducts({
    q: filters.q,
    category: filters.category,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    color: filters.color,
    size: filters.size,
    sort: filters.sort,
    page: filters.page,
    limit: perPage,
  });

  // ── Batch fetch related data (images, colors, sizes) ────────────
  const productIds = result.data.map((p) => p.id);

  let imagesMap = new Map<number, typeof schema.productImages.$inferSelect[]>();
  let colorsMap = new Map<number, typeof schema.productColors.$inferSelect[]>();
  let sizesMap = new Map<number, typeof schema.productSizes.$inferSelect[]>();

  if (productIds.length > 0) {
    const [allImages, allColors, allSizes] = await Promise.all([
      db
        .select()
        .from(schema.productImages)
        .where(inArray(schema.productImages.productId, productIds))
        .orderBy(schema.productImages.sortOrder),
      db
        .select()
        .from(schema.productColors)
        .where(inArray(schema.productColors.productId, productIds)),
      db
        .select()
        .from(schema.productSizes)
        .where(inArray(schema.productSizes.productId, productIds)),
    ]);

    for (const img of allImages) {
      const list = imagesMap.get(img.productId);
      if (list) {
        list.push(img);
      } else {
        imagesMap.set(img.productId, [img]);
      }
    }
    for (const c of allColors) {
      const list = colorsMap.get(c.productId);
      if (list) {
        list.push(c);
      } else {
        colorsMap.set(c.productId, [c]);
      }
    }
    for (const s of allSizes) {
      const list = sizesMap.get(s.productId);
      if (list) {
        list.push(s);
      } else {
        sizesMap.set(s.productId, [s]);
      }
    }
  }

  // ── Fetch categories & category counts ──────────────────────────
  const [dbCategories, categoryCounts] = await Promise.all([
    CategoryRepository.findAll(),
    getCategoryCounts(),
  ]);

  const categoryLookup = new Map(dbCategories.map((c) => [c.id, c]));

  // N
  // ── Enrich products with related data and map to UIProduct ──────
  const uiProducts = result.data.map((p) => {
    const enriched = {
      ...p,
      images: imagesMap.get(p.id) || [],
      colors: colorsMap.get(p.id) || [],
      sizes: sizesMap.get(p.id) || [],
      categoryName: categoryLookup.get(p.categoryId ?? -1)?.name ?? '',
      categorySlug: categoryLookup.get(p.categoryId ?? -1)?.slug ?? '',
    };
    return mapDbProduct(enriched);
  });

  // ── Build filter options ────────────────────────────────────────
  const categories = dbCategories.map((cat) => ({
    name: cat.name,
    slug: cat.slug,
    count: categoryCounts.get(cat.id) ?? 0,
  }));

  const [colors, sizes] = await Promise.all([
    getColorOptions(),
    getSizeOptions(),
  ]);

  // ── Determine heading ───────────────────────────────────────────
  let heading = 'All Products';
  if (filters.q) {
    heading = `Results for "${filters.q}"`;
  } else if (filters.category) {
    const cat = dbCategories.find((c) => c.slug === filters.category);
    heading = cat?.name ?? 'Products';
  }

  const filterOptions = {
    categories,
    colors,
    sizes,
    currentCategory: filters.category ?? '',
    currentColor: filters.color ?? '',
    currentSize: filters.size ?? '',
    currentMinPrice: filters.minPrice,
    currentMaxPrice: filters.maxPrice,
    currentSort: filters.sort,
    currentQ: filters.q ?? '',
  };

  return (
    <Suspense fallback={
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="skeleton h-10 w-64 rounded-lg mb-2" />
        <div className="skeleton h-5 w-96 rounded-lg mb-8" />
        <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="skeleton aspect-[3/4] w-full rounded-xl" />
          ))}
        </div>
      </div>
    }>
      <ProductsPageClient
        products={uiProducts}
        totalItems={result.total}
        totalPages={result.totalPages}
        currentPage={result.page}
        perPage={perPage}
        heading={heading}
        filterOptions={filterOptions}
      />
    </Suspense>
  );
}
