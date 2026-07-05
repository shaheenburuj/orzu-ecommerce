import type { Metadata } from 'next';
import Link from 'next/link';
import { getFilteredProducts } from '@/services/product-service';
import { mapDbProduct, toHeroSlide } from '@/lib/data-mapper';
import HeroCarousel from '@/components/storefront/HeroCarousel';
import ProductCard from '@/components/storefront/ProductCard';

export const metadata: Metadata = {
  title: 'ORZU — Premium Ladies Bags',
  description:
    'Discover ORZU — elegant, trend-forward ladies bags crafted for the modern woman. Shop handbags, totes, clutches, and more.',
};

export default async function HomePage() {
  // Fetch featured/trending products for the carousel
  const featureResult = await getFilteredProducts({ sort: 'popularity', page: 1, limit: 5 });
  const featuredProducts = featureResult.data.map(mapDbProduct);

  // Fetch trending products for the "Trending Now" section
  const trendingResult = await getFilteredProducts({ sort: 'popularity', page: 1, limit: 8 });
  const trendingProducts = trendingResult.data
    .filter(p => p.isTrending)
    .map(mapDbProduct)
    .slice(0, 4);

  // Hero slides from featured products
  const heroSlides = featuredProducts.length > 0
    ? featuredProducts.map(toHeroSlide)
    : [];

  return (
    <>
      {/* Hero Carousel */}
      <HeroCarousel slides={heroSlides} />

      {/* Brand Introduction */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid gap-12 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="font-display text-4xl font-bold tracking-tight text-neutral-900">
              Our Story
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-neutral-600">
              At ORZU, we believe every woman deserves a bag that reflects her
              strength, style, and sophistication. Each piece is thoughtfully
              designed with premium materials and impeccable craftsmanship —
              because you deserve nothing less.
            </p>
            <Link
              href="/products"
              className="focus-ring mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-accent-600 px-8 text-base font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Explore Collections
            </Link>
          </div>
          <div className="aspect-square rounded-xl bg-neutral-200" />
        </div>
      </section>

      {/* Trending Now */}
      <section className="bg-neutral-100 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
              Trending Now
            </h2>
            <Link
              href="/products"
              className="text-sm font-medium text-accent-600 hover:text-accent-700"
            >
              View All →
            </Link>
          </div>

          {trendingProducts.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {trendingProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    name: product.name,
                    slug: product.slug,
                    price: product.price,
                    discountPrice: product.discountPrice,
                    image: product.images[0]?.url,
                    isNew: product.isNew,
                    isTrending: product.isTrending,
                    material: product.material,
                    stock: product.stock,
                    colors: product.colors,
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-[3/4] w-full rounded-xl bg-neutral-200 animate-pulse" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-xl px-6 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            Stay in the Loop
          </h2>
          <p className="mt-3 text-neutral-600">
            Be the first to know about new arrivals, exclusive offers, and
            behind-the-scenes stories.
          </p>
          <form
            className="mt-6 flex flex-col gap-3 sm:flex-row"
            action="/api/newsletter"
            method="POST"
          >
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              className="focus-ring flex-1 rounded-lg border border-neutral-200 bg-white px-4 py-3 text-base text-neutral-900 placeholder:text-neutral-400"
              required
            />
            <button
              type="submit"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-lg bg-accent-600 px-6 text-base font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
