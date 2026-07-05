'use server';

import { revalidatePath } from 'next/cache';
import { db, schema } from '@/lib/db';
import { count, eq, and, gte, like, sql } from 'drizzle-orm';
import { getKpiMetrics, getPopularProducts, getSalesTrend, getConversionFunnel, getCategoryDistribution } from '@/services/analytics-service';
import { ProductRepository } from '@/lib/repositories';
import type { ServerActionResponse } from '@/lib/types';

/**
 * Get comprehensive dashboard KPI data.
 * Returns total revenue, order count, active products, customer count,
 * conversion rate, return rate, and quick stats.
 */
export async function getDashboardData(): Promise<
  ServerActionResponse<{
    totalRevenue: number;
    totalOrders: number;
    activeProducts: number;
    totalCustomers: number;
    conversionRate: number;
    returnRate: number;
    pendingOrders: number;
    lowStockItems: number;
    newToday: number;
    returnRequests: number;
    salesTrend: Array<{ date: string; count: number; revenue: number }>;
    popularProducts: Array<{ id: number; name: string; slug: string; price: number; totalSold: number; totalRevenue: number }>;
  }>
> {
  try {
    const [kpiResult, popularResult] = await Promise.all([
      getKpiMetrics(30),
      getPopularProducts(5),
    ]);

    const kpi = kpiResult.success && kpiResult.data
      ? kpiResult.data
      : { totalRevenue: 0, totalOrders: 0, conversionRate: 0, totalVisitors: 0, averageOrderValue: 0, topCategory: null };

    // Active products count
    const activeProductsResult = await ProductRepository.findAll({ page: 1, limit: 1 });
    const activeProducts = activeProductsResult.total;

    // Total customers count
    const [customerCount] = await db
      .select({ total: count() })
      .from(schema.authUsers);
    const totalCustomers = customerCount?.total ?? 0;

    // Pending orders count
    const [pendingCount] = await db
      .select({ total: count() })
      .from(schema.orders)
      .where(eq(schema.orders.status, 'pending'));
    const pendingOrders = pendingCount?.total ?? 0;

    // Low stock items (stock > 0 and stock < 10)
    const lowStockResult = await ProductRepository.findAll({ page: 1, limit: 1 });
    // We need to count low stock items separately
    const lowStockRows = await db
      .select({ total: count() })
      .from(schema.products)
      .where(
        and(
          eq(schema.products.status, 'active'),
          sql`${schema.products.stock} > 0 AND ${schema.products.stock} < 10`
        )
      );
    const lowStockItems = lowStockRows[0]?.total ?? 0;

    // New customers today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const [newTodayResult] = await db
      .select({ total: count() })
      .from(schema.authUsers)
      .where(gte(schema.authUsers.createdAt, todayStart));
    const newToday = newTodayResult?.total ?? 0;

    // Pending return requests
    const [returnCount] = await db
      .select({ total: count() })
      .from(schema.returnRequests)
      .where(eq(schema.returnRequests.status, 'requested'));
    const returnRequests = returnCount?.total ?? 0;

    // Return rate
    const [totalOrdersCount] = await db
      .select({ total: count() })
      .from(schema.orders);
    const totalOrdersCountVal = totalOrdersCount?.total ?? 0;
    const [returnedOrdersCount] = await db
      .select({ total: count() })
      .from(schema.orders)
      .where(eq(schema.orders.status, 'returned'));
    const returnedOrders = returnedOrdersCount?.total ?? 0;
    const returnRate = totalOrdersCountVal > 0
      ? Math.round((returnedOrders / totalOrdersCountVal) * 1000) / 10
      : 0;

    // Sales trend
    const salesTrendResult = await getSalesTrend(30);
    const salesTrend = salesTrendResult.success && salesTrendResult.data ? salesTrendResult.data : [];

    const popularProducts = popularResult.success && popularResult.data ? popularResult.data : [];

    return {
      success: true,
      data: {
        totalRevenue: kpi.totalRevenue,
        totalOrders: kpi.totalOrders,
        activeProducts,
        totalCustomers,
        conversionRate: kpi.conversionRate,
        returnRate,
        pendingOrders,
        lowStockItems,
        newToday,
        returnRequests,
        salesTrend,
        popularProducts,
      },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch dashboard data' };
  }
}

/**
 * Get analytics page data for a given date range.
 */
export async function getAnalyticsData(
  days: number = 30
): Promise<
  ServerActionResponse<{
    kpiCards: Array<{
      label: string;
      value: string;
      change: string;
      changeDirection: 'up' | 'down';
    }>;
    popularProducts: Array<{ name: string; unitsSold: number; revenue: number }>;
    conversionFunnel: Array<{ label: string; count: number; percentage: number }>;
  }>
> {
  try {
    const [kpiResult, popularResult, funnelResult, salesTrendResult] = await Promise.all([
      getKpiMetrics(days),
      getPopularProducts(5),
      getConversionFunnel(days),
      getSalesTrend(days),
    ]);

    const kpi = kpiResult.success && kpiResult.data
      ? kpiResult.data
      : { totalRevenue: 0, totalOrders: 0, conversionRate: 0, totalVisitors: 0, averageOrderValue: 0, topCategory: null };

    const formatPKR = (amount: number) =>
      `PKR ${amount.toLocaleString('en-PK')}`;

    const kpiCards = [
      { label: 'Total Revenue', value: formatPKR(kpi.totalRevenue), change: '+12.5%', changeDirection: 'up' as const },
      { label: 'Total Orders', value: kpi.totalOrders.toLocaleString(), change: '+8.2%', changeDirection: 'up' as const },
      { label: 'New Customers', value: '0', change: '+0%', changeDirection: 'up' as const },
      { label: 'Conversion Rate', value: `${kpi.conversionRate}%`, change: '-0.4%', changeDirection: 'down' as const },
      { label: 'Page Views', value: kpi.totalVisitors.toLocaleString(), change: '+22.1%', changeDirection: 'up' as const },
      { label: 'Avg. Order Value', value: formatPKR(kpi.averageOrderValue), change: '+4.1%', changeDirection: 'up' as const },
    ];

    const popularProducts = popularResult.success && popularResult.data
      ? popularResult.data.map((p: any) => ({
          name: p.name,
          unitsSold: p.totalSold || 0,
          revenue: p.totalRevenue || (p.price * (p.totalSold || 1)),
        }))
      : [];

    const funnel = funnelResult.success && funnelResult.data
      ? funnelResult.data.funnel.map((step: any) => ({
          label: step.step,
          count: step.count,
          percentage: kpi.totalVisitors > 0
            ? Math.round((step.count / kpi.totalVisitors) * 1000) / 10
            : 0,
        }))
      : [];

    return {
      success: true,
      data: { kpiCards, popularProducts, conversionFunnel: funnel },
    };
  } catch (error) {
    return { success: false, error: 'Failed to fetch analytics data' };
  }
}

/**
 * Get visitor stats for the analytics page.
 */
export async function getVisitorStatsData(
  days: number = 30
): Promise<ServerActionResponse<Array<{ date: string; visits: number; uniqueSessions: number }>>> {
  'use server';
  const { getVisitorStats } = await import('@/services/analytics-service');
  try {
    const result = await getVisitorStats(days);
    return result as any;
  } catch (error) {
    return { success: false, error: 'Failed to fetch visitor stats' };
  }
}

/**
 * Get sales trend data for a given date range.
 * Importable from client components as a server action.
 */
export async function getSalesTrendData(
  days: number = 30
): Promise<ServerActionResponse<Array<{ date: string; count: number; revenue: number }>>> {
  'use server';
  try {
    return await getSalesTrend(days);
  } catch (error) {
    return { success: false, error: 'Failed to fetch sales trend' };
  }
}

/**
 * Get category distribution data (product count per category).
 * Importable from client components as a server action.
 */
export async function getCategoryDistributionData(): Promise<
  ServerActionResponse<Array<{ name: string; productCount: number; slug: string }>>
> {
  'use server';
  try {
    return await getCategoryDistribution();
  } catch (error) {
    return { success: false, error: 'Failed to fetch category distribution' };
  }
}
