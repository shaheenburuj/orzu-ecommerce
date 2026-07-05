import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function ProductNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
        <ShoppingBag className="h-7 w-7 text-neutral-500" aria-hidden="true" />
      </div>
      <h1 className="text-lg font-semibold text-neutral-800">Product not found</h1>
      <p className="mt-1.5 text-sm text-neutral-500">
        The product you&apos;re looking for doesn&apos;t exist or may have been removed.
      </p>
      <Link
        href="/products"
        className="focus-ring mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-accent-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
      >
        Browse Products
      </Link>
    </div>
  );
}
