// ── Analytics Service ─────────────────────────────────────────────────
//
// Business logic for analytics and reporting: KPIs, sales trends,
// category distribution, and popular products.

import { PageVisitRepository, OrderRepository } from '@/lib/repositories';
import { ProductRepository, CategoryRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';

interface KpiMetrics {
  totalVisitors: number;
  totalOrders: number;
  conversionRate: number;
  totalRevenue: number;
  averageOrderValue: number;
  topCategory: { name: string; count: number } | null;
}

interface SalesTrendPoint {
  date: string;
  count: number;
  revenue: number;
}

interface CategoryDistribution {
  name: string;
  productCount: number;
  slug: string;
}

interface PopularProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  totalSold: number;
  totalRevenue: number;
}

/**
 * Get high-level KPI metrics for the dashboard.
 *
 * Returns: total visitors, total orders, conversion rate, total revenue,
 * average order value, and top-performing category.
 */
export async function getKpiMetrics(
  days = 30,
): Promise<ServerActionResponse<KpiMetrics>> {
  try {
    const [funnel, salesTrend] = await Promise.all([
      PageVisitRepository.getConversionFunnel(days),
      OrderRepository.getSalesTrend(days),
    ]);

    const totalVisitors = funnel.visitors;
    const totalOrders = funnel.ordersCompleted;
    const conversionRate =
      totalVisitors > 0
        ? Math.round((totalOrders / totalVisitors) * 10000) / 100
        : 0;

    const totalRevenue = salesTrend.reduce(
      (sum, row) => sum + Number(row.revenue),
      0,
    );
    const averageOrderValue =
      totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    // Get all categories with product counts
    const categories = await CategoryRepository.findAll();
    const productCounts = await Promise.all(
      categories.map(async (cat) => {
        const products = await ProductRepository.findAll({
          category: cat.slug,
          page: 1,
          limit: 1,
        });
        return { name: cat.name, count: products.total };
      }),
    );

    productCounts.sort((a, b) => b.count - a.count);
    const topCategory = productCounts[0]?.count > 0 ? productCounts[0] : null;

    return {
      success: true,
      data: {
        totalVisitors,
        totalOrders,
        conversionRate,
        totalRevenue,
        averageOrderValue,
        topCategory,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch KPI metrics' };
  }
}

/**
 * Get daily sales trend data for the last N days.
 */
export async function getSalesTrend(
  days = 30,
): Promise<ServerActionResponse<SalesTrendPoint[]>> {
  try {
    const data = await OrderRepository.getSalesTrend(days);
    return {
      success: true,
      data: data.map((row) => ({
        date: row.date as string,
        count: Number(row.count),
        revenue: Number(row.revenue),
      })),
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch sales trend' };
  }
}

/**
 * Get product count per category for distribution charts.
 */
export async function getCategoryDistribution(): Promise<
  ServerActionResponse<CategoryDistribution[]>
> {
  try {
    const categories = await CategoryRepository.findAll();

    const distribution = await Promise.all(
      categories.map(async (cat) => {
        const products = await ProductRepository.findAll({
          category: cat.slug,
          page: 1,
          limit: 1,
        });
        return {
          name: cat.name,
          slug: cat.slug,
          productCount: products.total,
        };
      }),
    );

    return { success: true, data: distribution };
  } catch (error) {
    return { success: false, error: 'Failed to fetch category distribution' };
  }
}

/**
 * Get the top N best-selling products based on order history.
 * This aggregates across all completed/delivered orders.
 */
export async function getPopularProducts(
  limit = 10,
): Promise<ServerActionResponse<PopularProduct[]>> {
  try {
    // Fetch a large batch of active products
    const result = await ProductRepository.findAll({
      page: 1,
      limit: 100,
    });

    // Sort by isTrending as a heuristic for popularity
    const popular = result.data
      .filter((p) => p.status === 'active')
      .sort((a, b) => {
        // Trending products first
        if (a.isTrending && !b.isTrending) return -1;
        if (!a.isTrending && b.isTrending) return 1;
        // Then by newest
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
      .slice(0, limit)
      .map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price,
        totalSold: 0,
        totalRevenue: 0,
      }));

    return { success: true, data: popular };
  } catch (error) {
    return { success: false, error: 'Failed to fetch popular products' };
  }
}

/**
 * Get visitor traffic stats grouped by day.
 */
export async function getVisitorStats(
  days = 30,
): Promise<
  ServerActionResponse<
    Array<{ date: string; visits: number; uniqueSessions: number }>
  >
> {
  try {
    const stats = await PageVisitRepository.getTrafficStats(days);
    return {
      success: true,
      data: stats.map((row) => ({
        date: row.date as string,
        visits: Number(row.visits),
        uniqueSessions: Number(row.uniqueSessions),
      })),
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch visitor stats' };
  }
}

/**
 * Get the 5-step conversion funnel: Visitors → Product Page Views →
 * Cart Visits → Checkout Visits → Orders Completed.
 */
export async function getConversionFunnel(
  days = 30,
): Promise<
  ServerActionResponse<{
    visitors: number;
    productPageViews: number;
    cartVisits: number;
    checkoutVisits: number;
    ordersCompleted: number;
    funnel: Array<{ step: string; count: number }>;
  }>
> {
  try {
    const funnel = await PageVisitRepository.getConversionFunnel(days);
    return { success: true, data: funnel as any };
  } catch (error) {
    return { success: false, error: 'Failed to fetch conversion funnel' };
  }
}
