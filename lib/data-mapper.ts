/**
 * Data Mapper — converts database types to UI display types
 */
import type { Category } from '@/lib/schema';

export interface UISize {
  id: number;
  name: string;
}

export interface UIColor {
  id: number;
  name: string;
  hexCode: string;
}

export interface UIImage {
  id: number;
  url: string;
  alt: string;
}

export interface UIProduct {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  images: UIImage[];
  colors: UIColor[];
  sizes: string[];
  material: string;
  stock: number;
  status: string;
  isNew: boolean;
  isTrending: boolean;
  tags: string;
  categoryId: number | null;
  categoryName?: string;
  categorySlug?: string;
}

export interface UICategory {
  id: number;
  name: string;
  slug: string;
  count: number;
  description?: string;
}

export function mapDbProduct(dbProduct: any): UIProduct {
  const images = (dbProduct.images || []).map((img: any) => ({
    id: img.id,
    url: img.url || '',
    alt: img.alt || dbProduct.name || '',
  }));

  const colors = (dbProduct.colors || []).map((c: any) => ({
    id: c.id,
    name: c.name,
    hexCode: c.hexCode,
  }));

  const sizes = (dbProduct.sizes || []).map((s: any) =>
    typeof s === 'string' ? s : s.name,
  );

  return {
    id: dbProduct.id,
    name: dbProduct.name,
    slug: dbProduct.slug,
    description: dbProduct.description || '',
    price: dbProduct.price,
    discountPrice: dbProduct.discountPrice || null,
    images,
    colors,
    sizes,
    material: dbProduct.material || '',
    stock: dbProduct.stock,
    status: dbProduct.status || 'active',
    isNew: Boolean(dbProduct.isNew),
    isTrending: Boolean(dbProduct.isTrending),
    tags: dbProduct.tags || '',
    categoryId: dbProduct.categoryId,
    categoryName: dbProduct.categoryName,
    categorySlug: dbProduct.categorySlug,
  };
}

export function mapDbCategory(cat: any, count: number): UICategory {
  return {
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    count,
    description: cat.description || '',
  };
}

/** Cart item for UI display */
export interface UICartItem {
  id: number;
  productId: number;
  name: string;
  slug: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
}

/** Hero carousel slide */
export interface HeroSlide {
  id: number;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number | null;
  image?: string | null;
  category?: string;
  isNew?: boolean;
  isTrending?: boolean;
}

export function toHeroSlide(product: UIProduct): HeroSlide {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    discountPrice: product.discountPrice,
    image: product.images[0]?.url || null,
    category: product.categoryName,
    isNew: product.isNew,
    isTrending: product.isTrending,
  };
}
