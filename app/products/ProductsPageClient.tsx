'use client';

import React, { useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Filter, X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ShoppingBag } from 'lucide-react';
import ProductCard from '@/components/storefront/ProductCard';
import Pagination from '@/components/ui/Pagination';
import type { UIProduct } from '@/lib/data-mapper';

interface FilterOptions {
  categories: { name: string; slug: string; count: number }[];
  colors: { name: string; hexCode: string; slug: string }[];
  sizes: string[];
  currentCategory: string;
  currentColor: string;
  currentSize: string;
  currentMinPrice?: number;
  currentMaxPrice?: number;
  currentSort: string;
  currentQ: string;
}

interface ProductsPageClientProps {
  products: UIProduct[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  perPage: number;
  heading: string;
  filterOptions: FilterOptions;
}

const SORT_OPTIONS: SelectOption[] = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

function ProductsPageClient({
  products,
  totalItems,
  totalPages,
  currentPage,
  perPage,
  heading,
  filterOptions,
}: ProductsPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [minPriceInput, setMinPriceInput] = useState(filterOptions.currentMinPrice?.toString() ?? '');
  const [maxPriceInput, setMaxPriceInput] = useState(filterOptions.currentMaxPrice?.toString() ?? '');

  const buildHref = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === undefined || value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      // Reset to page 1 when filters change
      if (!('page' in updates)) {
        params.delete('page');
      }
      const qs = params.toString();
      return `/products${qs ? `?${qs}` : ''}`;
    },
    [searchParams],
  );

  const handleSort = useCallback(
    (value: string) => {
      router.push(buildHref({ sort: value }));
    },
    [router, buildHref],
  );

  const handleCategoryClick = useCallback(
    (slug: string) => {
      router.push(buildHref({ category: slug || undefined }));
    },
    [router, buildHref],
  );

  const handleColorClick = useCallback(
    (hexCode: string) => {
      const newColor = filterOptions.currentColor === hexCode ? '' : hexCode;
      router.push(buildHref({ color: newColor || undefined }));
    },
    [router, buildHref, filterOptions.currentColor],
  );

  const handleSizeClick = useCallback(
    (size: string) => {
      const newSize = filterOptions.currentSize === size.toLowerCase() ? '' : size.toLowerCase();
      router.push(buildHref({ size: newSize || undefined }));
    },
    [router, buildHref, filterOptions.currentSize],
  );

  const handlePriceFilter = useCallback(() => {
    router.push(
      buildHref({
        minPrice: minPriceInput || undefined,
        maxPrice: maxPriceInput || undefined,
      }),
    );
  }, [router, buildHref, minPriceInput, maxPriceInput]);

  const handleClearAll = useCallback(() => {
    router.push('/products');
  }, [router]);

  const handlePageChange = useCallback(
    (page: number) => {
      router.push(buildHref({ page: String(page) }));
    },
    [router, buildHref],
  );

  // Active filter count
  const activeFilterCount =
    (filterOptions.currentCategory ? 1 : 0) +
    (filterOptions.currentColor ? 1 : 0) +
    (filterOptions.currentSize ? 1 : 0) +
    (filterOptions.currentMinPrice || filterOptions.currentMaxPrice ? 1 : 0) +
    (filterOptions.currentQ ? 1 : 0);

  // Filter panel content (shared between desktop sidebar and mobile sheet)
  const filterPanel = (
    <div className="space-y-6">
      {/* Search */}
      {filterOptions.currentQ && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">
            Search term
          </p>
          <div className="flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-700">
            <span className="flex-1 truncate">&quot;{filterOptions.currentQ}&quot;</span>
            <button
              type="button"
              onClick={() => router.push(buildHref({ q: undefined }))}
              className="focus-ring rounded p-0.5 text-neutral-400 hover:text-neutral-600"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Categories */}
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">
          Category
        </h4>
        <ul className="space-y-1">
          {filterOptions.categories.map((cat) => (
            <li key={cat.slug}>
              <button
                type="button"
                onClick={() => handleCategoryClick(cat.slug)}
                className={cn(
                  'focus-ring flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                  filterOptions.currentCategory === cat.slug
                    ? 'bg-accent-50 text-accent-600 font-medium'
                    : 'text-neutral-600 hover:bg-neutral-50',
                )}
              >
                <span>{cat.name}</span>
                <span className="text-xs text-neutral-400">{cat.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">
          Price Range (PKR)
        </h4>
        <div className="flex items-center gap-2">
          <input
            type="number"
            placeholder="Min"
            value={minPriceInput}
            onChange={(e) => setMinPriceInput(e.target.value)}
            className="focus-ring w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
            min={0}
          />
          <span className="text-neutral-400">–</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPriceInput}
            onChange={(e) => setMaxPriceInput(e.target.value)}
            className="focus-ring w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
            min={0}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="mt-2 w-full"
          onClick={handlePriceFilter}
        >
          Apply
        </Button>
      </div>

      {/* Color */}
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">
          Color
        </h4>
        <div className="flex flex-wrap gap-2">
          {filterOptions.colors.map((colorOpt) => {
            const isActive = filterOptions.currentColor === colorOpt.hexCode;
            return (
              <button
                key={colorOpt.slug}
                type="button"
                onClick={() => handleColorClick(colorOpt.hexCode)}
                className={cn(
                  'focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full transition-all duration-150',
                  isActive && 'ring-2 ring-accent-500 ring-offset-2',
                )}
                style={{ backgroundColor: colorOpt.hexCode }}
                title={colorOpt.name}
                aria-label={`Filter by ${colorOpt.name}`}
              >
                {isActive && (
                  <span className="h-3 w-3 rounded-full bg-white/60" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-widest text-neutral-500">
          Size
        </h4>
        <div className="flex flex-wrap gap-2">
          {filterOptions.sizes.map((s) => {
            const isActive = filterOptions.currentSize === s.toLowerCase();
            return (
              <button
                key={s}
                type="button"
                onClick={() => handleSizeClick(s)}
                className={cn(
                  'focus-ring rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-accent-500 bg-accent-50 text-accent-600'
                    : 'border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50',
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear all */}
      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={handleClearAll}
          className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-50"
        >
          <X className="h-4 w-4" />
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Heading */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            {heading}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">{totalItems} products</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile filter toggle */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="focus-ring inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-accent-600 px-1.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort */}
          <Select
            options={SORT_OPTIONS}
            value={filterOptions.currentSort}
            onChange={(e) => handleSort(e.target.value)}
            className="min-w-[160px]"
            aria-label="Sort products"
          />
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop sidebar filter */}
        <aside className="hidden w-60 flex-shrink-0 lg:block">
          <Card noPadding className="sticky top-24 p-5">
            {filterPanel}
          </Card>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {products.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7" />}
              headline="No products found"
              description={
                activeFilterCount > 0
                  ? 'Try adjusting your search or filter criteria'
                  : 'Check back soon for new arrivals'
              }
              actionLabel={activeFilterCount > 0 ? 'Clear Filters' : 'Browse All'}
              onAction={activeFilterCount > 0 ? handleClearAll : () => router.push('/products')}
            />
          ) : (
            <>
              {/* Product grid */}
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      id: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: product.price,
                      discountPrice: product.discountPrice,
                      image: product.images?.[0]?.url || undefined,
                      isNew: product.isNew,
                      isTrending: product.isTrending,
                      material: product.material,
                      stock: product.stock,
                      colors: product.colors?.map((c) => ({
                        name: c.name,
                        hexCode: c.hexCode,
                      })),
                    }}
                  />
                ))}
              </div>

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                perPage={perPage}
                onPageChange={handlePageChange}
                className="mt-10"
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile filters sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] rounded-t-2xl bg-white shadow-floating animate-fade-in-up">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 className="text-lg font-semibold text-neutral-900">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="focus-ring -mr-2 rounded-lg p-2 text-neutral-400 hover:bg-neutral-100"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5" style={{ maxHeight: 'calc(85vh - 64px)' }}>
              {filterPanel}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductsPageClient;
