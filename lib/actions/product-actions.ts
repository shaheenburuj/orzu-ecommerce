'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { productFormSchema } from '@/lib/validations';
import { createProduct, updateProduct, deleteProduct } from '@/services/product-service';
import type { ServerActionResponse } from '@/lib/types';
import type { Product } from '@/lib/schema';

/**
 * Create a new product.
 * Validates with productFormSchema and delegates to the product service.
 * On success, revalidates product listing pages and redirects to the
 * new product's admin edit page.
 */
export async function createProductAction(
  data: Record<string, unknown>,
): Promise<ServerActionResponse<Product>> {
  try {
    const parsed = productFormSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e) => e.message).join('; '),
      };
    }

    const result = await createProduct(parsed.data);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to create product' };
    }

    revalidatePath('/products');
    revalidatePath('/admin/products');
    revalidatePath('/');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create product';
    return { success: false, error: message };
  }
}

/**
 * Update an existing product.
 * Validates with productFormSchema and delegates to the product service.
 * On success, revalidates affected routes.
 */
export async function updateProductAction(
  id: number,
  data: Record<string, unknown>,
): Promise<ServerActionResponse<Product>> {
  try {
    const parsed = productFormSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e) => e.message).join('; '),
      };
    }

    const result = await updateProduct(id, parsed.data);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to update product' };
    }

    revalidatePath('/products');
    revalidatePath('/products/[slug]', 'page');
    revalidatePath('/admin/products');
    revalidatePath('/admin/products/[id]', 'page');
    revalidatePath('/');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update product';
    return { success: false, error: message };
  }
}

/**
 * Delete a product by its ID.
 * On success, revalidates affected routes and redirects to the
 * admin product listing.
 */
export async function deleteProductAction(
  id: number,
): Promise<ServerActionResponse<Product>> {
  try {
    const result = await deleteProduct(id);

    if (!result.success) {
      return { success: false, error: result.error ?? 'Failed to delete product' };
    }

    revalidatePath('/products');
    revalidatePath('/admin/products');
    revalidatePath('/');

    return { success: true, data: result.data };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete product';
    return { success: false, error: message };
  }
}
