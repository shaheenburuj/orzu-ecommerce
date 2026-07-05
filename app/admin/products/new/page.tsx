'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import Card from '@/components/ui/Card';
import { createProductAction } from '@/lib/actions/admin-product-actions';
import { getAdminCategories } from '@/lib/actions/admin-category-actions';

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

interface CategoryOption {
  value: string;
  label: string;
}

export default function NewProductPage() {
  const router = useRouter();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [material, setMaterial] = useState('');
  const [stock, setStock] = useState('');
  const [status, setStatus] = useState('active');
  const [tags, setTags] = useState('');

  const [colors, setColors] = useState<ColorEntry[]>([{ name: '', hex: '#e11d48' }]);
  const [sizes, setSizes] = useState<SizeEntry[]>([{ name: '' }]);
  const [images, setImages] = useState<ImageEntry[]>([{ url: '', alt: '' }]);

  // Fetch categories on mount
  useEffect(() => {
    async function loadCategories() {
      try {
        const result = await getAdminCategories();
        if (result.success && result.data) {
          setCategoryOptions(
            result.data.map((c) => ({
              value: String(c.id),
              label: c.name,
            })),
          );
        }
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    }
    loadCategories();
  }, []);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!categoryId) {
      setError('Please select a category.');
      return;
    }

    setSubmitting(true);

    try {
      const data = {
        name,
        description: description || '',
        sku,
        categoryId: Number(categoryId),
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : null,
        material: material || '',
        stock: Number(stock),
        status: status as 'active' | 'draft',
        isNew: false,
        isTrending: false,
        tags: tags || '',
        images: images
          .filter((img) => img.url)
          .map((img, i) => ({ url: img.url, alt: img.alt, sortOrder: i })),
        colors: colors
          .filter((c) => c.name)
          .map((c) => ({ name: c.name, hexCode: c.hex })),
        sizes: sizes
          .filter((s) => s.name)
          .map((s) => ({ name: s.name })),
      };

      const result = await createProductAction(data as unknown as Record<string, unknown>);

      if (result.success) {
        router.push('/admin/products');
      } else {
        setError(result.error || 'Failed to create product');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Add Product</h1>
          <p className="mt-1 text-sm text-neutral-500">Create a new product listing</p>
        </div>
        <Button variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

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
                options={categoryOptions}
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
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
          <Button variant="primary" type="submit" disabled={submitting}>
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating…
              </>
            ) : (
              'Create Product'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
