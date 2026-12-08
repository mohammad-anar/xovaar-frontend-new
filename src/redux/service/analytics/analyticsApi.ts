/* eslint-disable @typescript-eslint/no-explicit-any */
import { baseApi } from "@/redux/api/baseApi";
import { OrderData } from "../order/orderApi";

export interface DashboardOverview {
  totalRevenue: number;
  revenueGrowthPercent: number;
  totalOrders: number;
  pendingOrders: number;
  lowStockCount: number;
  totalCustomers: number;
  weeklyTrend: Array<{
    day: string;
    date: string;
    revenue: number;
    orders: number;
  }>;
  orderStatusBreakdown: Array<{
    name: string;
    count: number;
    value: number;
    color: string;
  }>;
  recentOrders: OrderData[];
  topProducts: Array<{
    id: string;
    title: string;
    subCategory: string;
    price: number;
    imageUrl: string;
    inStock: boolean;
    stockQuantity: number;
    soldUnits: number;
    revenue: number;
  }>;
}

export interface SalesAnalytics {
  summary: {
    averageOrderValue: number;
    grossSalesYtd: number;
    totalValidRevenue: number;
    validOrderCount: number;
    totalCustomers: number;
    returningCustomerRate: number;
    deliveryRate: number;
  };
  revenueChartData: Array<{
    month: string;
    revenue: number;
    orders: number;
    target: number;
  }>;
  statusCounts: Record<string, number>;
  deliveryBreakdown: {
    insideDhaka: number;
    insideDhakaRevenue: number;
    outsideDhaka: number;
    outsideDhakaRevenue: number;
  };
  categoryDistribution: Array<{ name: string; productCount: number }>;
  subCategoryDistribution: Array<{ name: string; count: number }>;
  categoryRevenueShare: Array<{
    name: string;
    revenue: number;
    value: number;
    color: string;
  }>;
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query<{ success: boolean; data: DashboardOverview }, void>({
      query: () => ({
        url: "/analytics/overview",
        method: "GET",
      }),
      providesTags: ["analytics", "orders"],
    }),

    getSalesAnalytics: builder.query<{ success: boolean; data: SalesAnalytics }, void>({
      query: () => ({
        url: "/analytics/sales",
        method: "GET",
      }),
      providesTags: ["analytics", "orders"],
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetSalesAnalyticsQuery,
} = analyticsApi;

export default analyticsApi;
