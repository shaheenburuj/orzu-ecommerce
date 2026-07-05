'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Plus, X, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

interface ColorEntry {
  name: string;
  hex: string;
}

interface SizeEntry {
  name: string;
}

interface ImageEntry {
  url: string;
  alt: string;
}

const CATEGORY_OPTIONS = [
  { value: 'totes', label: 'Totes' },
  { value: 'crossbody', label: 'Crossbody' },
  { value: 'clutches', label: 'Clutches' },
  { value: 'sling', label: 'Sling' },
  { value: 'shoulder', label: 'Shoulder' },
  { value: 'evening', label: 'Evening' },
  { value: 'satchels', label: 'Satchels' },
  { value: 'backpacks', label: 'Backpacks' },
];

// ── Mock data by ID ────────────────────────────────────────────────────

interface MockProductData {
  id: string;
  name: string;
  description: string;
  sku: string;
  category: string;
  price: string;
  discountPrice: string;
  material: string;
  stock: string;
  status: string;
  tags: string;
  colors: ColorEntry[];
  sizes: SizeEntry[];
  images: ImageEntry[];
}

const MOCK_PRODUCT: MockProductData = {
  id: '1',
  name: 'Elegant Leather Tote',
  description: 'A sophisticated leather tote bag perfect for everyday use. Crafted from premium full-grain leather with reinforced stitching and a spacious interior.',
  sku: 'ORZ-001',
  category: 'totes',
  price: '8500',
  discountPrice: '7200',
  material: 'Full-Grain Leather',
  stock: '45',
  status: 'active',
  tags: 'leather, tote, premium, everyday',
  colors: [
    { name: 'Tan Brown', hex: '#8B6914' },
    { name: 'Black', hex: '#000000' },
    { name: 'Cognac', hex: '#9A3B1C' },
  ],
  sizes: [
    { name: 'Small' },
    { name: 'Medium' },
    { name: 'Large' },
  ],
  images: [
    { url: '/placeholder.png', alt: 'Front view' },
    { url: '/placeholder.png', alt: 'Side view' },
  ],
};

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  // Load mock data (in production, fetch from API/repo)
  const [name, setName] = useState(MOCK_PRODUCT.name);
  const [description, setDescription] = useState(MOCK_PRODUCT.description);
  const [sku, setSku] = useState(MOCK_PRODUCT.sku);
  const [category, setCategory] = useState(MOCK_PRODUCT.category);
  const [price, setPrice] = useState(MOCK_PRODUCT.price);
  const [discountPrice, setDiscountPrice] = useState(MOCK_PRODUCT.discountPrice);
  const [material, setMaterial] = useState(MOCK_PRODUCT.material);
  const [stock, setStock] = useState(MOCK_PRODUCT.stock);
  const [status, setStatus] = useState(MOCK_PRODUCT.status);
  const [tags, setTags] = useState(MOCK_PRODUCT.tags);

  const [colors, setColors] = useState<ColorEntry[]>(MOCK_PRODUCT.colors);
  const [sizes, setSizes] = useState<SizeEntry[]>(MOCK_PRODUCT.sizes);
  const [images, setImages] = useState<ImageEntry[]>(MOCK_PRODUCT.images);

  const addColor = () => setColors((prev) => [...prev, { name: '', hex: '#000000' }]);
  const removeColor = (i: number) => setColors((prev) => prev.filter((_, idx) => idx !== i));
  const updateColor = (i: number, field: keyof ColorEntry, value: string) =>
    setColors((prev) => prev.map((c, idx) => (idx === i ? { ...c, [field]: value } : c)));

  const addSize = () => setSizes((prev) => [...prev, { name: '' }]);
  const removeSize = (i: number) => setSizes((prev) => prev.filter((_, idx) => idx !== i));
  const updateSize = (i: number, value: string) =>
    setSizes((prev) => prev.map((s, idx) => (idx === i ? { ...s, name: value } : s)));

  const addImage = () => setImages((prev) => [...prev, { url: '', alt: '' }]);
  const removeImage = (i: number) => setImages((prev) => prev.filter((_, idx) => idx !== i));
  const updateImage = (i: number, field: keyof ImageEntry, value: string) =>
    setImages((prev) => prev.map((img, idx) => (idx === i ? { ...img, [field]: value } : img)));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock submit
    console.log('Updated product', productId, {
      name, description, sku, category, price, discountPrice, material, stock, status, tags,
      colors: colors.filter((c) => c.name),
      sizes: sizes.filter((s) => s.name),
      images: images.filter((img) => img.url),
    });
    router.push('/admin/products');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/products"
              className="focus-ring -ml-1 rounded-lg p-1.5 text-neutral-400 hover:text-neutral-600 transition-colors"
              aria-label="Back to products"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-neutral-900">Edit Product</h1>
              <p className="mt-1 text-sm text-neutral-500">
                {MOCK_PRODUCT.name} &middot;{' '}
                <Badge variant={status === 'active' ? 'success' : 'default'}>
                  {status === 'active' ? 'Active' : 'Draft'}
                </Badge>
              </p>
            </div>
          </div>
        </div>
        <Button variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700">Basic Information</h2>
          <div className="space-y-4">
            <Input
              label="Product Name *"
              placeholder="e.g. Elegant Leather Tote"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Textarea
              label="Description"
              placeholder="Describe the product, its features, materials, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="SKU *"
                placeholder="e.g. ORZ-001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
              <Select
                label="Category *"
                placeholder="Select category"
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Pricing & Stock */}
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-neutral-700">Pricing &amp; Stock</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Price (PKR) *"
              type="number"
              min={0}
              placeholder="e.g. 8500"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <Input
              label="Discount Price (PKR)"
              type="number"
              min={0}
              placeholder="e.g. 6500"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
            />
            <Input
              label="Stock *"
              type="number"
              min={0}
              placeholder="e.g. 50"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              required
            />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Material"
              placeholder="e.g. Genuine Leather"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
            />
            <Input
              label="Tags (comma separated)"
              placeholder="e.g. leather, tote, premium"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">Status</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-neutral-700">
                <input
                  type="radio"
                  name="status"
                  value="active"
                  checked={status === 'active'}
                  onChange={(e) => setStatus(e.target.value)}
                  className="focus-ring h-4 w-4 text-accent-600"
                />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm text-neutral-700">
                <input
                  type="radio"
                  name="status"
                  value="draft"
                  checked={status === 'draft'}
                  onChange={(e) => setStatus(e.target.value)}
                  className="focus-ring h-4 w-4 text-neutral-400"
                />
                Draft
              </label>
            </div>
          </div>
        </Card>

        {/* Colors */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-700">Colors</h2>
            <Button type="button" variant="ghost" size="sm" onClick={addColor} leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add Color
            </Button>
          </div>
          <div className="space-y-3">
            {colors.map((color, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="color"
                  value={color.hex}
                  onChange={(e) => updateColor(i, 'hex', e.target.value)}
                  className="h-9 w-9 rounded-lg border border-neutral-200 cursor-pointer"
                  aria-label={`Color ${i + 1} hex`}
                />
                <Input
                  placeholder="Color name (e.g. Rose Gold)"
                  value={color.name}
                  onChange={(e) => updateColor(i, 'name', e.target.value)}
                  className="flex-1"
                />
                {colors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeColor(i)}
                    className="focus-ring rounded-lg p-1.5 text-neutral-400 hover:text-rose-600 transition-colors"
                    aria-label={`Remove color ${i + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Sizes */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-700">Sizes</h2>
            <Button type="button" variant="ghost" size="sm" onClick={addSize} leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add Size
            </Button>
          </div>
          <div className="space-y-3">
            {sizes.map((size, i) => (
              <div key={i} className="flex items-center gap-3">
                <Input
                  placeholder="Size name (e.g. Small, Medium, One Size)"
                  value={size.name}
                  onChange={(e) => updateSize(i, e.target.value)}
                  className="flex-1"
                />
                {sizes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSize(i)}
                    className="focus-ring rounded-lg p-1.5 text-neutral-400 hover:text-rose-600 transition-colors"
                    aria-label={`Remove size ${i + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Images */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-neutral-700">Images</h2>
            <Button type="button" variant="ghost" size="sm" onClick={addImage} leftIcon={<Plus className="h-3.5 w-3.5" />}>
              Add Image URL
            </Button>
          </div>
          <div className="space-y-3">
            {images.map((img, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="flex flex-1 flex-col gap-2 sm:flex-row">
                  <Input
                    placeholder="Image URL"
                    value={img.url}
                    onChange={(e) => updateImage(i, 'url', e.target.value)}
                    className="flex-[3]"
                  />
                  <Input
                    placeholder="Alt text"
                    value={img.alt}
                    onChange={(e) => updateImage(i, 'alt', e.target.value)}
                    className="flex-[2]"
                  />
                </div>
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="focus-ring mt-1 rounded-lg p-1.5 text-neutral-400 hover:text-rose-600 transition-colors"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" type="button" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
