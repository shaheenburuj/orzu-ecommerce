'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, FolderTree, Plus } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DataTable, type Column } from '@/components/admin/DataTable';
import { getCategoriesWithCounts, type CategoryRow } from '@/lib/actions/admin-category-actions';
import Link from 'next/link';

export default function AdminCategoriesPage() {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getCategoriesWithCounts();
      if (result.success && result.data) {
        setCategories(result.data);
        setTotalCount(result.data.length);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filtered = search
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.slug.toLowerCase().includes(search.toLowerCase()) ||
          (c.parentName && c.parentName.toLowerCase().includes(search.toLowerCase())),
      )
    : categories;

  const columns: Column<CategoryRow>[] = [
    {
      key: 'name',
      label: 'Name',
      render: (item) => (
        <div className="flex items-center gap-2">
          <FolderTree className="h-4 w-4 text-neutral-400" aria-hidden="true" />
          <span className="font-medium text-neutral-900">{item.name}</span>
        </div>
      ),
    },
    {
      key: 'slug',
      label: 'Slug',
      hideOnTablet: true,
      render: (item) => (
        <code className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-600 font-mono">
          {item.slug}
        </code>
      ),
    },
    {
      key: 'parentName',
      label: 'Parent',
      render: (item) => (
        <span className="text-neutral-600">
          {item.parentName ?? <span className="text-neutral-300 italic">—</span>}
        </span>
      ),
    },
    {
      key: 'productCount',
      label: 'Products',
      hideOnMobile: true,
      render: (item) => (
        <Badge variant="default">{item.productCount} product{item.productCount !== 1 ? 's' : ''}</Badge>
      ),
    },
    {
      key: 'sortOrder',
      label: 'Sort Order',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-500 text-sm">{item.sortOrder}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Categories</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage product categories — {loading ? '...' : `${totalCount} total categories`}
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
            New Category
          </Button>
        </Link>
      </div>

      {/* Search */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Search by name, slug or parent category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            {loading ? 'Loading...' : `${filtered.length} category${filtered.length !== 1 ? 'ies' : ''} found`}
          </div>
        </div>
      </Card>

      {/* Table */}
      {loading ? (
        <Card className="flex items-center justify-center p-12">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-neutral-300" aria-hidden="true" />
            <p className="mt-2 text-sm text-neutral-400">Loading categories...</p>
          </div>
        </Card>
      ) : (
        <DataTable<CategoryRow>
          columns={columns}
          data={filtered}
          rowKey={(c) => c.id}
          emptyHeadline="No categories found"
          emptyMessage={search ? 'Try a different search term.' : 'No categories have been created yet.'}
        />
      )}
    </div>
  );
}
