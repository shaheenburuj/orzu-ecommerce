// ── Product Service ────────────────────────────────────────────────────
//
// Business logic for product retrieval, search, and CRUD.
// Delegates data access to ProductRepository and validates via Zod.

import { ProductRepository } from '@/lib/repositories';
import { productSchema, productFormSchema } from '@/lib/validations';
import type {
  ProductFilters,
  ServerActionResponse,
  PaginatedResponse,
} from '@/lib/types';
import type { Product, NewProduct, NewProductImage, NewProductColor, NewProductSize } from '@/lib/schema';
import { slugify } from '@/lib/utils';

/**
 * Get paginated, filtered products.
 */
export async function getFilteredProducts(
  filters: ProductFilters = {},
): Promise<PaginatedResponse<Product>> {
  return ProductRepository.findAll(filters);
}

/**
 * Get a single product by its URL slug, including images, colors, and sizes.
 */
export async function getProductBySlug(
  slug: string,
): Promise<ServerActionResponse<Product & { images: any[]; colors: any[]; sizes: any[] }>> {
  try {
    const product = await ProductRepository.findBySlug(slug);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }
    return { success: true, data: product as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch product' };
  }
}

/**
 * Get up to `limit` related products in the same category as the given product,
 * excluding the product itself.
 */
export async function getRelatedProducts(
  productId: number,
  limit = 4,
): Promise<ServerActionResponse<Product[]>> {
  try {
    const product = await ProductRepository.findById(productId);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    const categoryProducts = await ProductRepository.findAll({
      category: undefined, // We'll filter manually below by categoryId
      page: 1,
      limit: 100,
    });

    // Filter by same category, exclude current product
    const related = categoryProducts.data
      .filter((p) => p.categoryId === product.categoryId && p.id !== productId)
      .slice(0, limit);

    return { success: true, data: related };
  } catch (error) {
    return { success: false, error: 'Failed to fetch related products' };
  }
}

/**
 * Get featured (trending + active) products.
 */
export async function getFeaturedProducts(): Promise<ServerActionResponse<Product[]>> {
  try {
    const result = await ProductRepository.findAll({
      sort: 'popularity',
      page: 1,
      limit: 20,
    });

    // Filter for isTrending and active status
    const featured = result.data.filter(
      (p) => p.isTrending === true && p.status === 'active',
    );

    return { success: true, data: featured };
  } catch (error) {
    return { success: false, error: 'Failed to fetch featured products' };
  }
}

/**
 * Full-text search across products with optional additional filters.
 */
export async function searchProducts(
  q: string,
  filters?: Omit<ProductFilters, 'q'>,
): Promise<PaginatedResponse<Product>> {
  return ProductRepository.findAll({ ...filters, q });
}

/**
 * Create a new product with its images, colours, and sizes.
 * Validates input with `productFormSchema`.
 */
export async function createProduct(
  data: unknown,
): Promise<ServerActionResponse<Product>> {
  try {
    const parsed = productFormSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { images, colors, sizes, ...productFields } = parsed.data;

    const product = await ProductRepository.create({
      product: {
        ...productFields,
        slug: slugify(productFields.name),
        discountPrice: productFields.discountPrice ?? null,
        material: productFields.material ?? '',
        tags: productFields.tags ?? '',
      } as NewProduct,
      images: images.map((img) => ({
        url: img.url,
        alt: img.alt ?? '',
        sortOrder: img.sortOrder,
      })) as Omit<NewProductImage, 'productId'>[],
      colors: colors.map((c) => ({
        name: c.name,
        hexCode: c.hexCode,
      })) as Omit<NewProductColor, 'productId'>[],
      sizes: sizes.map((s) => ({
        name: s.name,
      })) as Omit<NewProductSize, 'productId'>[],
    });

    return { success: true, data: product };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create product';
    return { success: false, error: message };
  }
}

/**
 * Update an existing product. Validates input with `productFormSchema`.
 */
export async function updateProduct(
  id: number,
  data: unknown,
): Promise<ServerActionResponse<Product>> {
  try {
    const parsed = productFormSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues.map((e: any) => e.message).join('; '),
      };
    }

    const { images, colors, sizes, ...productFields } = parsed.data;

    const product = await ProductRepository.update(id, {
      product: {
        ...productFields,
        slug: slugify(productFields.name),
        discountPrice: productFields.discountPrice ?? null,
        material: productFields.material ?? '',
        tags: productFields.tags ?? '',
      } as Partial<NewProduct>,
      images: images.map((img) => ({
        url: img.url,
        alt: img.alt ?? '',
        sortOrder: img.sortOrder,
      })) as Omit<NewProductImage, 'productId'>[],
      colors: colors.map((c) => ({
        name: c.name,
        hexCode: c.hexCode,
      })) as Omit<NewProductColor, 'productId'>[],
      sizes: sizes.map((s) => ({
        name: s.name,
      })) as Omit<NewProductSize, 'productId'>[],
    });

    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    return { success: true, data: product };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update product';
    return { success: false, error: message };
  }
}

/**
 * Get trending products (active + isTrending).
 */
export async function getTrendingProducts(
  limit = 8,
): Promise<ServerActionResponse<Product[]>> {
  try {
    const result = await ProductRepository.findAll({
      sort: 'popularity',
      page: 1,
      limit,
    });

    const trending = result.data.filter(
      (p) => p.isTrending === true && p.status === 'active',
    );

    return { success: true, data: trending };
  } catch (error) {
    return { success: false, error: 'Failed to fetch trending products' };
  }
}

/**
 * Delete a product by its ID.
 */
export async function deleteProduct(
  id: number,
): Promise<ServerActionResponse<Product>> {
  try {
    const product = await ProductRepository.remove(id);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }
    return { success: true, data: product };
  } catch (error) {
    return { success: false, error: 'Failed to delete product' };
  }
}
