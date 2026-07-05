import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'ORZU — Premium Ladies Bags',
  description:
    'Discover ORZU — elegant, trend-forward ladies bags crafted for the modern woman. Shop handbags, totes, clutches, and more.',
};

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative flex h-[80vh] min-h-[500px] w-full items-center justify-center bg-neutral-100">
        <div className="hero-mesh absolute inset-0 opacity-40" />
        <div className="relative z-10 max-w-2xl px-6 text-center">
          <h1 className="font-display text-5xl font-bold tracking-tight text-neutral-900 md:text-7xl">
            Elegance in Every Stitch
          </h1>
          <p className="mt-4 text-lg text-neutral-600">
            Discover ORZU — premium ladies bags crafted for the modern woman.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <a
              href="/products"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-lg bg-accent-600 px-8 text-base font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Shop Collection
            </a>
            <a
              href="/deals"
              className="focus-ring inline-flex h-12 items-center justify-center rounded-lg border border-neutral-300 bg-white px-8 text-base font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              View Deals
            </a>
          </div>
        </div>
      </section>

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
            <a
              href="/products"
              className="focus-ring mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-accent-600 px-8 text-base font-semibold text-white transition-colors hover:bg-accent-700"
            >
              Explore Collections
            </a>
          </div>
          <div className="aspect-square rounded-xl bg-neutral-200" />
        </div>
      </section>

      {/* Trending Section Placeholder */}
      <section className="bg-neutral-100 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
            Trending Now
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="skeleton aspect-[3/4] w-full rounded-xl"
              />
            ))}
          </div>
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
