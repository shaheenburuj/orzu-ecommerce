'use server';

import { revalidatePath } from 'next/cache';
import { ProductRepository, CategoryRepository } from '@/lib/repositories';
import { createProductAction, updateProductAction, deleteProductAction } from './product-actions';
import type { ServerActionResponse, ProductFilters } from '@/lib/types';
import type { Product } from '@/lib/schema';

/**
 * Get paginated products with category names for the admin products page.
 */
export async function getAdminProducts(
  filters: ProductFilters = {}
): Promise<
  ServerActionResponse<{
    data: (Product & { categoryName: string })[];
    total: number;
  }>
> {
  try {
    const result = await ProductRepository.findAll(filters);
    const categories = await CategoryRepository.findAll();
    const catMap = new Map(categories.map((c) => [c.id, c.name]));

    const data = result.data.map((p) => ({
      ...p,
      categoryName: p.categoryId ? catMap.get(p.categoryId) || '' : '',
    }));

    return { success: true, data: { data, total: result.total } };
  } catch (error) {
    return { success: false, error: 'Failed to fetch products' };
  }
}

/**
 * Get a single product with full details (images, colors, sizes) for editing.
 */
export async function getAdminProduct(id: number): Promise<
  ServerActionResponse<Product & { images: any[]; colors: any[]; sizes: any[]; categoryName: string }>
> {
  try {
    const product = await ProductRepository.findById(id);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }
    const cat = product.categoryId ? await CategoryRepository.findById(product.categoryId) : null;
    return {
      success: true,
      data: { ...product, categoryName: cat?.name || '' },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch product' };
  }
}

export { createProductAction, updateProductAction, deleteProductAction };
