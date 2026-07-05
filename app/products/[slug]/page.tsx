import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { auth } from '@/lib/auth';
import { getOrCreateCartId } from '@/lib/cart-cookie';
import { CartRepository } from '@/lib/repositories';
import { MOCK_PRODUCTS } from '@/components/storefront/mock-data';
import ProductDetailClient from './ProductDetailClient';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.name} — ORZU`,
      description: product.description.slice(0, 160),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = MOCK_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  // Get related products (same category, exclude current)
  const relatedProducts = MOCK_PRODUCTS.filter(
    (p) => p.categorySlug === product.categorySlug && p.slug !== product.slug,
  ).slice(0, 4);

  // Resolve the cart ID via session cookie
  const session = await auth();
  let cartId = '';

  try {
    const cookieCartId = await getOrCreateCartId();
    // Ensure a cart exists in the DB
    const cart = await CartRepository.findOrCreate({
      userId: session?.user?.id ?? null,
      sessionId: cookieCartId,
    });
    cartId = cart.id;
  } catch {
    // Cart unavailable — component will create one on mount
    cartId = '';
  }

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={relatedProducts}
      initialCartId={cartId}
    />
  );
}
