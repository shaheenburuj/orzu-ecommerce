import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Spinner } from '@/components/ui/Spinner';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_COLORS, MOCK_SIZES } from '@/components/storefront/mock-data';
import ProductsPageClient from './ProductsPageClient';

export const metadata: Metadata = {
  title: 'All Products',
  description: 'Browse our collection of premium ladies bags — handbags, totes, clutches, crossbody bags, and more.',
};

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const dynamic = 'force-dynamic';

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;

  // Parse search params
  const q = typeof params.q === 'string' ? params.q.toLowerCase() : '';
  const category = typeof params.category === 'string' ? params.category : '';
  const minPrice = typeof params.minPrice === 'string' ? Number(params.minPrice) : undefined;
  const maxPrice = typeof params.maxPrice === 'string' ? Number(params.maxPrice) : undefined;
  const color = typeof params.color === 'string' ? params.color.toLowerCase() : '';
  const size = typeof params.size === 'string' ? params.size.toLowerCase() : '';
  const sort = typeof params.sort === 'string' ? params.sort : 'popularity';
  const page = typeof params.page === 'string' ? Math.max(1, Number(params.page)) : 1;
  const perPage = 12;

  // Filter products
  let filtered = [...MOCK_PRODUCTS];

  if (q) {
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.toLowerCase().includes(q),
    );
  }

  if (category) {
    filtered = filtered.filter((p) => p.categorySlug === category);
  }

  if (minPrice !== undefined) {
    filtered = filtered.filter((p) => (p.discountPrice ?? p.price) >= minPrice);
  }

  if (maxPrice !== undefined) {
    filtered = filtered.filter((p) => (p.discountPrice ?? p.price) <= maxPrice);
  }

  if (color) {
    filtered = filtered.filter((p) =>
      p.colors.some((c) => c.hexCode.toLowerCase() === color || c.name.toLowerCase() === color),
    );
  }

  if (size) {
    filtered = filtered.filter((p) =>
      p.sizes.some((s) => s.toLowerCase() === size),
    );
  }

  // Sort
  switch (sort) {
    case 'price_asc':
      filtered.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
      break;
    case 'price_desc':
      filtered.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
      break;
    case 'newest':
      filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      break;
    default:
      // popularity — keep original order
      break;
  }

  // Paginate
  const totalItems = filtered.length;
  const totalPages = Math.ceil(totalItems / perPage);
  const startIndex = (page - 1) * perPage;
  const pagedProducts = filtered.slice(startIndex, startIndex + perPage);

  // Determine heading
  const heading = q
    ? `Results for "${q}"`
    : category
      ? MOCK_CATEGORIES.find((c) => c.slug === category)?.name ?? 'Products'
      : 'All Products';

  const filterOptions = {
    categories: MOCK_CATEGORIES,
    colors: MOCK_COLORS,
    sizes: MOCK_SIZES,
    currentCategory: category,
    currentColor: color,
    currentSize: size,
    currentMinPrice: minPrice,
    currentMaxPrice: maxPrice,
    currentSort: sort,
    currentQ: q,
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
        products={pagedProducts}
        totalItems={totalItems}
        totalPages={totalPages}
        currentPage={page}
        perPage={perPage}
        heading={heading}
        filterOptions={filterOptions}
      />
    </Suspense>
  );
}
