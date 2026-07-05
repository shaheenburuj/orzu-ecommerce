import React from 'react';
import Link from 'next/link';

const FOOTER_CATEGORIES = [
  { label: 'Handbags', href: '/products?category=handbags' },
  { label: 'Tote Bags', href: '/products?category=tote-bags' },
  { label: 'Clutches', href: '/products?category=clutches' },
  { label: 'Shoulder Bags', href: '/products?category=shoulder-bags' },
  { label: 'Crossbody Bags', href: '/products?category=crossbody-bags' },
  { label: 'Backpacks', href: '/products?category=backpacks' },
  { label: 'Sling Bags', href: '/products?category=sling-bags' },
  { label: 'Wallets & Accessories', href: '/products?category=wallets' },
];

const CUSTOMER_SERVICE_LINKS = [
  { label: 'Returns & Exchanges', href: '/returns' },
  { label: 'Shipping Information', href: '/shipping' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="font-display text-xl font-bold tracking-tight text-neutral-900">
              ORZU
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-neutral-500">
              Premium ladies bags crafted for the modern woman. Thoughtfully designed with
              premium materials and impeccable craftsmanship.
            </p>
            <div className="mt-4 flex gap-3">
              {/* Social icons — placeholder */}
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-400">
                <span className="text-xs font-bold">IG</span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-400">
                <span className="text-xs font-bold">FB</span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-400">
                <span className="text-xs font-bold">YT</span>
              </div>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-700">
              Shop
            </h4>
            <ul className="space-y-2">
              {FOOTER_CATEGORIES.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-500 transition-colors hover:text-accent-600 focus-ring rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-700">
              Customer Service
            </h4>
            <ul className="space-y-2">
              {CUSTOMER_SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-neutral-500 transition-colors hover:text-accent-600 focus-ring rounded"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter signup */}
          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-widest text-neutral-700">
              Newsletter
            </h4>
            <p className="mb-3 text-sm text-neutral-500">
              Be the first to know about new arrivals and exclusive offers.
            </p>
            <form
              action="/api/newsletter"
              method="POST"
              className="flex gap-2"
              // TODO: replace with actual newsletter submission
            >
              <input
                type="email"
                placeholder="your@email.com"
                required
                className="focus-ring min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400"
              />
              <button
                type="submit"
                className="focus-ring inline-flex items-center rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 border-t border-neutral-200 pt-6 text-center text-xs text-neutral-400">
          &copy; {currentYear} ORZU. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
