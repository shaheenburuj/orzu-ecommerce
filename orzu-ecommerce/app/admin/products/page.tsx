'use client';

import React, { useState } from 'react';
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

// ── Mock Data ──────────────────────────────────────────────────────────

interface MockProduct {
  id: string;
  name: string;
  image: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'draft';
}

const MOCK_PRODUCTS: MockProduct[] = [
  { id: '1', name: 'Elegant Leather Tote', image: '/placeholder.png', sku: 'ORZ-001', category: 'Totes', price: 8500, stock: 45, status: 'active' },
  { id: '2', name: 'Chic Crossbody Bag', image: '/placeholder.png', sku: 'ORZ-002', category: 'Crossbody', price: 6200, stock: 30, status: 'active' },
  { id: '3', name: 'Classic Clutch Evening', image: '/placeholder.png', sku: 'ORZ-003', category: 'Clutches', price: 4800, stock: 0, status: 'draft' },
  { id: '4', name: 'Mini Sling Bag', image: '/placeholder.png', sku: 'ORZ-004', category: 'Sling', price: 3900, stock: 22, status: 'active' },
  { id: '5', name: 'Canvas Shoulder Bag', image: '/placeholder.png', sku: 'ORZ-005', category: 'Shoulder', price: 5500, stock: 18, status: 'active' },
  { id: '6', name: 'Quilted Chain Bag', image: '/placeholder.png', sku: 'ORZ-006', category: 'Evening', price: 9500, stock: 0, status: 'draft' },
  { id: '7', name: 'Jute Beach Tote', image: '/placeholder.png', sku: 'ORZ-007', category: 'Totes', price: 2800, stock: 60, status: 'active' },
  { id: '8', name: 'Leather Satchel', image: '/placeholder.png', sku: 'ORZ-008', category: 'Satchels', price: 7200, stock: 15, status: 'active' },
];

function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}

export default function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MockProduct | null>(null);
  const [products, setProducts] = useState(MOCK_PRODUCTS);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()),
  );

  const handleDelete = () => {
    if (!deleteTarget) return;
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const columns: Column<MockProduct>[] = [
    {
      key: 'image',
      label: 'Image',
      render: (item) => (
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100 text-xs text-neutral-400">
          <Image
            src={item.image}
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
      key: 'category',
      label: 'Category',
      hideOnMobile: true,
      render: (item) => (
        <span className="text-neutral-600">{item.category}</span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (item) => (
        <span className="font-medium text-neutral-900">{formatPrice(item.price)}</span>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (item) => (
        <span
          className={cn(
            'font-medium',
            item.stock === 0 ? 'text-rose-600' : item.stock < 20 ? 'text-amber-600' : 'text-emerald-600',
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
            Manage your product catalog — {products.length} total products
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
            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </Card>

      {/* Table */}
      <DataTable<MockProduct>
        columns={columns}
        data={filtered}
        rowKey={(p) => p.id}
        onRowClick={(item) => {
          window.location.href = `/admin/products/${item.id}/edit`;
        }}
        emptyHeadline="No products found"
        emptyMessage={search ? 'Try a different search term.' : 'Add your first product to get started.'}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Product"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
