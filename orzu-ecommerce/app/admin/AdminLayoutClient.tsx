'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  RotateCcw,
  Tag,
  Menu,
  X,
  LogOut,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Products', href: '/admin/products', icon: Package },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Returns', href: '/admin/returns', icon: RotateCcw },
  { label: 'Deals', href: '/admin/deals', icon: Tag },
];

export default function AdminLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 hidden h-full flex-col border-r border-neutral-200 bg-white transition-all duration-200 lg:flex',
          sidebarCollapsed ? 'w-16' : 'w-60',
        )}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex h-16 items-center border-b border-neutral-200 px-4',
            sidebarCollapsed ? 'justify-center' : 'gap-3',
          )}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white text-sm font-bold">
            O
          </div>
          {!sidebarCollapsed && (
            <span className="font-display text-lg font-bold text-neutral-900">ORZU</span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'focus-ring flex items-center rounded-lg text-sm font-medium transition-colors',
                  sidebarCollapsed ? 'justify-center px-2 py-2' : 'gap-3 px-3 py-2.5',
                  active
                    ? 'bg-accent-50 text-accent-600'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900',
                )}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle + admin badge */}
        <div className="border-t border-neutral-200 p-3">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn(
              'focus-ring flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700',
              sidebarCollapsed && 'justify-center px-2',
            )}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <Menu className="h-4 w-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div
        className={cn(
          'flex flex-1 flex-col transition-all duration-200',
          'lg:ml-60',
          sidebarCollapsed && 'lg:ml-16',
        )}
      >
        {/* Top header bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-neutral-200 bg-white/90 backdrop-blur-glass px-4 sm:px-6">
          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="focus-ring -ml-2 rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 lg:hidden"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent-600" aria-hidden="true" />
            <span className="text-sm font-semibold text-neutral-700">Admin Panel</span>
          </div>

          <div className="flex-1" />

          <Link
            href="/"
            className="focus-ring rounded-lg px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            View Store
          </Link>

          <Link
            href="/api/auth/signout"
            className="focus-ring inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute left-0 top-0 h-full w-64 max-w-[80vw] bg-white shadow-floating animate-slide-in-right">
            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-600 text-white text-sm font-bold">
                  O
                </div>
                <span className="font-display text-lg font-bold text-neutral-900">ORZU</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="focus-ring -mr-2 rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1 p-4">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      'focus-ring flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors',
                      active
                        ? 'bg-accent-50 text-accent-600'
                        : 'text-neutral-600 hover:bg-neutral-50',
                    )}
                  >
                    <Icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
              <hr className="my-3 border-neutral-200" />
              <Link
                href="/"
                className="focus-ring flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-neutral-600 hover:bg-neutral-50"
              >
                View Store
              </Link>
              <Link
                href="/api/auth/signout"
                className="focus-ring flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-neutral-600 hover:bg-neutral-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Link>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
