'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  User,
  LogIn,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { getCartCountAction } from '@/lib/actions/cart-actions';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'All Products', href: '/products' },
  { label: 'Handbags', href: '/products?category=handbags' },
  { label: 'Clutches', href: '/products?category=clutches' },
  { label: 'Tote Bags', href: '/products?category=tote-bags' },
  { label: 'Deals', href: '/deals' },
];

export default function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const isLoggedIn = !!session?.user;

  // Fetch initial cart count from the server
  useEffect(() => {
    async function fetchCartCount() {
      try {
        const res = await getCartCountAction();
        if (res.success && res.data) {
          setCartCount(res.data.count);
        }
      } catch {
        // server unreachable — keep 0
      }
    }
    fetchCartCount();
  }, []);

  // Read wishlist count from localStorage (no server-side wishlist yet)
  useEffect(() => {
    try {
      const storedWishlist = localStorage.getItem('orzu-wishlist');
      if (storedWishlist) {
        const items = JSON.parse(storedWishlist);
        setWishlistCount(items.length);
      }
    } catch {
      // localStorage not available
    }
  }, []);

  // Listen for cart/wishlist updates via custom events
  useEffect(() => {
    const handleCartUpdate = (e: CustomEvent) => {
      setCartCount(e.detail?.count ?? 0);
    };
    const handleWishlistUpdate = (e: CustomEvent) => {
      setWishlistCount(e.detail?.count ?? 0);
    };
    window.addEventListener('cart-updated', handleCartUpdate as EventListener);
    window.addEventListener('wishlist-updated', handleWishlistUpdate as EventListener);
    return () => {
      window.removeEventListener('cart-updated', handleCartUpdate as EventListener);
      window.removeEventListener('wishlist-updated', handleWishlistUpdate as EventListener);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  // Close account dropdown on outside click
  useEffect(() => {
    if (!accountMenuOpen) return;
    const handleClick = () => setAccountMenuOpen(false);
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [accountMenuOpen]);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        window.location.href = `/products?q=${encodeURIComponent(searchQuery.trim())}`;
      }
    },
    [searchQuery],
  );

  const handleSignOut = useCallback(async () => {
    await signOut({ callbackUrl: '/' });
  }, []);

  return (
    <header className="surface-glass sticky top-0 z-50 w-full">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="focus-ring -ml-2 flex items-center justify-center rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Logo */}
        <Link
          href="/"
          className="focus-ring font-display text-xl font-bold tracking-tight text-neutral-900"
        >
          ORZU
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href.split('?')[0]) &&
                  link.href !== '/';
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'focus-ring rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'text-accent-600 bg-accent-50'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Search */}
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="focus-ring inline-flex items-center justify-center rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
            aria-label="Toggle search"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Wishlist */}
          <Link
            href="/account/wishlist"
            className="focus-ring relative inline-flex items-center justify-center rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
            {wishlistCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className="focus-ring relative inline-flex items-center justify-center rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
            aria-label="Shopping cart"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-600 px-1 text-[10px] font-bold text-white">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          {/* Account dropdown */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAccountMenuOpen(!accountMenuOpen);
              }}
              className="focus-ring inline-flex items-center justify-center rounded-lg p-2 text-neutral-600 hover:bg-neutral-100"
              aria-label="Account menu"
              aria-expanded={accountMenuOpen}
            >
              <User className="h-5 w-5" aria-hidden="true" />
              <ChevronDown className="ml-0.5 h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-full mt-1 w-48 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-floating animate-fade-in">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/account"
                      className="focus-ring block px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="focus-ring block px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/account/wishlist"
                      className="focus-ring block px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      Wishlist
                    </Link>
                    <Link
                      href="/account/addresses"
                      className="focus-ring block px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      Addresses
                    </Link>
                    <hr className="border-neutral-200" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="focus-ring flex w-full items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className="focus-ring flex items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      <LogIn className="h-4 w-4" />
                      Sign In
                    </Link>
                    <Link
                      href="/auth/register"
                      className="focus-ring block px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search bar (expandable) */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 pb-4 pt-2 sm:px-6 animate-fade-in">
          <form onSubmit={handleSearch} className="mx-auto max-w-2xl">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="focus-ring w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="focus-ring absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 hover:text-neutral-600"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile menu drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer */}
          <div className="absolute left-0 top-0 h-full w-72 max-w-[80vw] bg-white shadow-floating animate-slide-in-right">
            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-4">
              <span className="font-display text-lg font-bold text-neutral-900">
                Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="focus-ring -mr-2 rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="p-4" aria-label="Mobile navigation">
              <ul className="space-y-1">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(link.href.split('?')[0]) &&
                        link.href !== '/';
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          'focus-ring block rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                          isActive
                            ? 'bg-accent-50 text-accent-600'
                            : 'text-neutral-700 hover:bg-neutral-50',
                        )}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <hr className="my-4 border-neutral-200" />

              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="focus-ring flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  <LogIn className="h-5 w-5 text-neutral-400" />
                  Sign Out
                </button>
              ) : (
                <Link
                  href="/auth/login"
                  className="focus-ring flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  <User className="h-5 w-5 text-neutral-400" />
                  Sign In / Register
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
