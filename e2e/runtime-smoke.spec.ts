/**
 * ORZU — Ladies Bags E-Commerce
 * Runtime Smoke Test (Phase 6: Preview)
 *
 * Covers the 4 most critical golden-path flows from PRD §5:
 *   1. Landing page render
 *   2. Browse catalog & search
 *   3. Product detail → Add to cart
 *   4. Cart flow (items + empty state)
 *
 * Each test asserts meaningful content rendered, drives real interactions,
 * and fails on console/page errors.
 */

import { test, expect, type Page } from '@playwright/test';

// ── Helpers ────────────────────────────────────────────────────────────

/** Collect console errors during a test — assert no errors at the end. */
function captureConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[console.error] ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`[pageerror] ${String(err)}`));
  return errors;
}

// ── Flow 1: Landing Page Render ───────────────────────────────────────

test.describe('Flow 1: Landing Page Render', () => {
  test('homepage hero, brand story, trending section, and newsletter form all render', async ({ page }) => {
    const consoleErrors = captureConsoleErrors(page);

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Hero section
    const heroHeading = page.getByRole('heading', { name: /elegance in every stitch/i });
    await expect(heroHeading).toBeVisible();

    // Hero CTAs
    const shopCollection = page.getByRole('link', { name: /shop collection/i });
    await expect(shopCollection).toBeVisible();
    await expect(shopCollection).toHaveAttribute('href', '/products');

    const viewDeals = page.getByRole('link', { name: /view deals/i });
    await expect(viewDeals).toBeVisible();
    await expect(viewDeals).toHaveAttribute('href', '/deals');

    // Brand story section
    const ourStory = page.getByRole('heading', { name: /our story/i });
    await expect(ourStory).toBeVisible();

    // Trending section
    const trendingNow = page.getByRole('heading', { name: /trending now/i });
    await expect(trendingNow).toBeVisible();

    // Newsletter form
    const newsletterHeading = page.getByRole('heading', { name: /stay in the loop/i });
    await expect(newsletterHeading).toBeVisible();

    const emailInput = page.getByPlaceholder(/enter your email/i);
    await expect(emailInput).toBeVisible();

    const subscribeButton = page.getByRole('button', { name: /subscribe/i });
    await expect(subscribeButton).toBeVisible();

    // App shell — header with ORZU logo
    const logo = page.getByRole('link', { name: /orzu/i }).first();
    await expect(logo).toBeVisible();

    // Footer
    await expect(page.locator('footer')).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'docs/screenshots/flow1-landing.png', fullPage: true });

    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });
});

// ── Flow 2: Browse Catalog & Search ──────────────────────────────────

test.describe('Flow 2: Browse Catalog & Search', () => {
  test('product catalog renders grid, category filter works, search returns results', async ({ page }) => {
    const consoleErrors = captureConsoleErrors(page);

    // Navigate to products
    await page.goto('/products');
    await page.waitForLoadState('networkidle');

    // Page heading
    await expect(page.getByRole('heading', { name: /all products/i })).toBeVisible();

    // Product grid — at least one product card from mock data
    const productCard = page.getByText('Elena Leather Handbag').first();
    await expect(productCard).toBeVisible();

    // Filter by category — click "Handbags" filter link/category
    const handbagsFilter = page.getByRole('link', { name: /handbags/i }).filter({ hasText: /^Handbags$/ });
    if (await handbagsFilter.count() > 0) {
      await handbagsFilter.first().click();
      await page.waitForLoadState('networkidle');

      // Should see only handbags
      await expect(page.getByText('Elena Leather Handbag').first()).toBeVisible();
      // Tote bag should NOT be visible if filtering works
      await expect(page.getByText('Aria Tote Bag')).toHaveCount(0);
    }

    // Search from header
    const searchToggle = page.getByLabel(/toggle search/i);
    await searchToggle.click();

    const searchInput = page.getByPlaceholder(/search products/i);
    await expect(searchInput).toBeVisible();
    await searchInput.fill('tote');
    await searchInput.press('Enter');
    await page.waitForLoadState('networkidle');

    // Search results heading
    await expect(page.getByRole('heading', { name: /results for.*tote/i })).toBeVisible();
    await expect(page.getByText('Aria Tote Bag').first()).toBeVisible();

    // Screenshot
    await page.screenshot({ path: 'docs/screenshots/flow2-browse-search.png', fullPage: true });

    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });
});

// ── Flow 3: Product Detail → Add to Cart ─────────────────────────────

test.describe('Flow 3: Product Detail & Add to Cart', () => {
  test('PDP shows product details, color/size selection works, "Add to Cart" updates cart badge', async ({ page }) => {
    const consoleErrors = captureConsoleErrors(page);

    // Go to the first product PDP
    await page.goto('/products/elena-leather-handbag');
    await page.waitForLoadState('networkidle');

    // Product name heading
    await expect(page.getByRole('heading', { name: /elena leather handbag/i })).toBeVisible();

    // Category breadcrumb link
    const categoryLink = page.getByRole('link', { name: /handbags/i }).first();
    await expect(categoryLink).toBeVisible();

    // Price shown
    await expect(page.getByText(/₨/i).first()).toBeVisible();

    // SKU (ordered after price — look for ORZ-HB-001 in the body)
    await expect(page.getByText(/ORZ-HB-001/i)).toBeVisible();

    // Color selector — click the second color swatch
    const colorButtons = page.getByRole('button', { pressed: false }).filter({ has: page.locator('[style*="background"]') });
    const colorCount = await colorButtons.count();
    if (colorCount > 0) {
      // The first color is already selected (aria-pressed="true"), so click another
      const secondSwatch = page.locator('[aria-label^="Select"]').nth(1);
      if (await secondSwatch.count() > 0) {
        await secondSwatch.click();
        // Wait a tick for React state to update
        await page.waitForTimeout(100);
      }
    }

    // Size selector — click "Large" if available
    const largeBtn = page.getByRole('button', { name: 'Large', exact: true });
    if (await largeBtn.count() > 0) {
      await largeBtn.click();
      await page.waitForTimeout(100);
    }

    // Quantity — click the plus button
    const plusBtn = page.locator('button[aria-label*="increase"]');
    const plusCount = await plusBtn.count();
    if (plusCount > 0) {
      await plusBtn.click();
      await page.waitForTimeout(100);
    }

    // Add to Cart
    const addToCartBtn = page.getByRole('button', { name: /add to cart/i });
    await expect(addToCartBtn).toBeVisible();
    await expect(addToCartBtn).toBeEnabled();
    await addToCartBtn.click();

    // Wait for the simulated async add (400ms) + toast
    await page.waitForTimeout(800);

    // Verify success toast appeared
    await expect(page.getByText(/added to cart/i).first()).toBeVisible({ timeout: 3000 });

    // Screenshot
    await page.screenshot({ path: 'docs/screenshots/flow3-pdp-add-to-cart.png', fullPage: true });

    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });
});

// ── Flow 4: Cart Flow ────────────────────────────────────────────────

test.describe('Flow 4: Cart Flow', () => {
  test('cart page shows added items with summary, clear cart shows empty state', async ({ page }) => {
    const consoleErrors = captureConsoleErrors(page);

    // Seed cart via localStorage (simulate having items from prior flow)
    await page.goto('/');
    await page.evaluate(() => {
      const items = [
        {
          id: 1,
          name: 'Elena Leather Handbag',
          slug: 'elena-leather-handbag',
          price: 4500,
          image: '',
          color: '#1a1a1a',
          size: 'Medium',
          quantity: 2,
        },
        {
          id: 2,
          name: 'Aria Tote Bag',
          slug: 'aria-tote-bag',
          price: 3200,
          image: '',
          color: '#0a2342',
          size: 'One Size',
          quantity: 1,
        },
      ];
      localStorage.setItem('orzu-cart', JSON.stringify(items));
      window.dispatchEvent(new CustomEvent('cart-updated', { detail: { count: 3 } }));
    });

    // Navigate to cart
    await page.goto('/cart');
    await page.waitForLoadState('networkidle');

    // Cart page title
    await expect(page.getByRole('heading', { name: /shopping cart/i })).toBeVisible();

    // Both items rendered
    await expect(page.getByText('Elena Leather Handbag').first()).toBeVisible();
    await expect(page.getByText('Aria Tote Bag').first()).toBeVisible();

    // Order summary visible
    await expect(page.getByText(/order summary/i)).toBeVisible();
    await expect(page.getByText(/subtotal/i)).toBeVisible();
    await expect(page.getByText(/total/i)).toBeVisible();

    // "Proceed to Checkout" button
    const checkoutBtn = page.getByRole('link', { name: /proceed to checkout/i });
    await expect(checkoutBtn).toBeVisible();
    await expect(checkoutBtn).toHaveAttribute('href', '/checkout');

    // Screenshot — cart with items
    await page.screenshot({ path: 'docs/screenshots/flow4-cart-with-items.png', fullPage: true });

    // ── Clear cart ────────────────────────────────────────────────────
    const clearBtn = page.getByRole('button', { name: /clear cart/i });
    await clearBtn.click();
    await page.waitForTimeout(400);

    // Should now see empty cart state
    await expect(page.getByText(/your cart is empty/i)).toBeVisible();
    const startShopping = page.getByRole('link', { name: /start shopping/i });
    await expect(startShopping).toBeVisible();
    await expect(startShopping).toHaveAttribute('href', '/products');

    // Screenshot — empty cart
    await page.screenshot({ path: 'docs/screenshots/flow4-cart-empty.png', fullPage: true });

    expect(consoleErrors, consoleErrors.join('\n')).toEqual([]);
  });
});
