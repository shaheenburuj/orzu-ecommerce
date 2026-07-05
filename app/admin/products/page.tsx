'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Plus, Search, Trash2, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable, type Column } from '@/components/admin/DataTable';
import Card from '@/components/ui/Card';
import {
  getAdminProducts,
  deleteProductAction,
} from '@/lib/actions/admin-product-actions';
import type { Product } from '@/lib/schema';

// ── Row type for the admin table ───────────────────────────────────────

interface ProductRow {
  id: number;
  name: string;
  imageUrl: string;
  sku: string;
  categoryName: string;
  price: number;
  stock: number;
  status: 'active' | 'draft';
}

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

function toProductRow(p: Product & { categoryName: string }): ProductRow {
  const images = (p as any).images as { url: string }[] | undefined;
  return {
    id: p.id,
    name: p.name,
    imageUrl: images?.[0]?.url || '/placeholder.png',
    sku: p.sku,
    categoryName: p.categoryName,
    price: p.price,
    stock: p.stock,
    status: (p.status as 'active' | 'draft') || 'draft',
  };
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProductRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getAdminProducts({ page: 1, limit: 500 });
      if (result.success && result.data) {
        const rows = result.data.data.map(toProductRow);
        setProducts(rows);
        setTotal(result.data.total);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const result = await deleteProductAction(deleteTarget.id);
      if (result.success) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        setTotal((prev) => prev - 1);
      } else {
        console.error('Delete failed:', result.error);
      }
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const columns: Column<ProductRow>[] = [
    {
      key: 'image',
      label: 'Image',
      render: (item) => (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-xs text-neutral-400">
          <Image
            src={item.imageUrl}
            alt={item.name}
            width={40}
            height={40}
            className="rounded-lg object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      render: (item) => (
        <span className="font-medium text-neutral-900">{item.name}</span>
      ),
    },
    {
      key: 'sku',
      label: 'SKU',
      hideOnTablet: true,
      render: (item) => (
        <span className="text-xs font-mono text-neutral-500">{item.sku}</span>
      ),
    },
    {
      key: 'categoryName',
      label: 'Category',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-600">{item.categoryName}</span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (item) => (
        <span className="font-medium text-neutral-900">
          {formatPrice(item.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (item) => (
        <span
          className={cn(
            'font-medium',
            item.stock === 0
              ? 'text-rose-600'
              : item.stock < 20
                ? 'text-amber-600'
                : 'text-emerald-600',
          )}
        >
          {item.stock}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item) => (
        <Badge variant={item.status === 'active' ? 'success' : 'default'}>
          {item.status === 'active' ? 'Active' : 'Draft'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (item) => (
        <div className="flex items-center gap-1">
          <Link
            href={`/admin/products/${item.id}/edit`}
            className="focus-ring inline-flex items-center justify-center rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-accent-600 transition-colors"
            aria-label={`Edit ${item.name}`}
          >
            <Edit3 className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(item);
            }}
            className="focus-ring inline-flex items-center justify-center rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            aria-label={`Delete ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Products</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage your product catalog — {total} total products
          </p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="primary" size="md" leftIcon={<Plus className="h-4 w-4" />}>
            Add Product
          </Button>
        </Link>
      </div>

      {/* Search */}
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <Input
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            {loading
              ? 'Loading…'
              : `${filtered.length} product${filtered.length !== 1 ? 's' : ''} found`}
          </div>
        </div>
      </Card>

      {/* Table */}
      <DataTable<ProductRow>
        columns={columns}
        data={filtered}
        loading={loading}
        rowKey={(p) => p.id}
        onRowClick={(item) => {
          window.location.href = `/admin/products/${item.id}/edit`;
        }}
        emptyHeadline="No products found"
        emptyMessage={
          search
            ? 'Try a different search term.'
            : 'Add your first product to get started.'
        }
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel={isDeleting ? 'Deleting…' : 'Delete'}
        variant="danger"
      />
    </div>
  );
}
