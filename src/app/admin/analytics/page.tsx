"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, Download, Layers, Truck } from "lucide-react";
import { useGetSalesAnalyticsQuery } from "@/redux/service/analytics/analyticsApi";
import { MetricGridSkeleton } from "@/components/skeleton/MetricCardSkeleton";
import { toast } from "sonner";

export default function AdminAnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [timeframe, setTimeframe] = useState<"12m" | "6m">("12m");
  const { data: apiAnalytics, isLoading } = useGetSalesAnalyticsQuery();

  useEffect(() => {
    setMounted(true);
  }, []);

  const analytics = apiAnalytics?.data;
  const summary = analytics?.summary;

  const allMonthlyData = analytics?.revenueChartData ?? [];
  const revenueData = timeframe === "6m" ? allMonthlyData.slice(-6) : allMonthlyData;

  const categoryShare = analytics?.categoryRevenueShare ?? [];

  const deliveryData = [
    {
      name: "Inside Dhaka (৳70)",
      orders: analytics?.deliveryBreakdown?.insideDhaka ?? 0,
      revenue: analytics?.deliveryBreakdown?.insideDhakaRevenue ?? 0,
    },
    {
      name: "Outside Dhaka (৳130)",
      orders: analytics?.deliveryBreakdown?.outsideDhaka ?? 0,
      revenue: analytics?.deliveryBreakdown?.outsideDhakaRevenue ?? 0,
    },
  ];

  const handleExport = () => {
    if (!analytics) {
      toast.error("Analytics data is still loading.");
      return;
    }

    const lines: string[] = [
      "Section,Metric,Value",
      `Summary,Average Order Value (BDT),${summary?.averageOrderValue ?? 0}`,
      `Summary,Gross Sales YTD (BDT),${summary?.grossSalesYtd ?? 0}`,
      `Summary,Total Valid Revenue (BDT),${summary?.totalValidRevenue ?? 0}`,
      `Summary,Valid Orders,${summary?.validOrderCount ?? 0}`,
      `Summary,Unique Customers,${summary?.totalCustomers ?? 0}`,
      `Summary,Returning Customer Rate (%),${summary?.returningCustomerRate ?? 0}`,
      `Summary,Order Delivery Rate (%),${summary?.deliveryRate ?? 0}`,
      "",
      "Month,Revenue (BDT),Orders,Target (BDT)",
      ...allMonthlyData.map((row) => `${row.month},${row.revenue},${row.orders},${row.target}`),
      "",
      "Delivery Zone,Orders,Revenue (BDT)",
      ...deliveryData.map((d) => `"${d.name}",${d.orders},${d.revenue}`),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `xovaar-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("Analytics CSV Report Downloaded");
  };

  if (!mounted || isLoading) {
    return (
      <div className="space-y-6 select-none animate-pulse">
        <div className="bg-white border border-neutral-200/90 p-6 shadow-2xs space-y-2">
          <div className="w-28 h-3 bg-neutral-200" />
          <div className="w-64 h-6 bg-neutral-300" />
          <div className="w-80 h-3 bg-neutral-200" />
        </div>
        <MetricGridSkeleton count={4} />
        <div className="h-80 bg-white border border-neutral-200/90" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-neutral-200/90 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#166534]">
            Business Intelligence
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight uppercase mt-0.5">
            Analytics &amp; Performance Reports
          </h2>
          <p className="text-xs text-neutral-500 mt-1 font-medium">
            Real-time sales metrics, category revenue shares, and shipping distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex border border-neutral-300 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTimeframe("12m")}
              className={`px-3 py-2 cursor-pointer transition-colors ${
                timeframe === "12m" ? "bg-neutral-900 text-white" : "bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              12M
            </button>
            <button
              type="button"
              onClick={() => setTimeframe("6m")}
              className={`px-3 py-2 cursor-pointer transition-colors ${
                timeframe === "6m" ? "bg-neutral-900 text-white" : "bg-white text-neutral-700 hover:bg-neutral-50"
              }`}
            >
              6M
            </button>
          </div>

          <button
            onClick={handleExport}
            className="bg-neutral-900 hover:bg-black text-white text-xs font-bold uppercase tracking-wider px-4 py-2.5 transition-colors flex items-center gap-2 shadow-2xs cursor-pointer"
          >
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Financial Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200/90 p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Average Order Value (AOV)
          </div>
          <div className="text-2xl font-black text-neutral-900">
            ৳ {(summary?.averageOrderValue ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-neutral-500 font-medium mt-1">
            Across {summary?.validOrderCount ?? 0} active orders
          </div>
        </div>

        <div className="bg-white border border-neutral-200/90 p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Gross Sales YTD
          </div>
          <div className="text-2xl font-black text-neutral-900">
            ৳ {(summary?.grossSalesYtd ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">
            Current calendar year
          </div>
        </div>

        <div className="bg-white border border-neutral-200/90 p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Returning Customer Rate
          </div>
          <div className="text-2xl font-black text-neutral-900">
            {summary?.returningCustomerRate ?? 0}%
          </div>
          <div className="text-[11px] text-neutral-500 font-medium mt-1">
            From {summary?.totalCustomers ?? 0} unique customers
          </div>
        </div>

        <div className="bg-white border border-neutral-200/90 p-5 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Order Delivery Rate
          </div>
          <div className="text-2xl font-black text-neutral-900">
            {summary?.deliveryRate ?? 0}%
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">
            Successfully delivered ratio
          </div>
        </div>
      </div>

      {/* Main Revenue vs Target Chart */}
      <div className="bg-white border border-neutral-200/90 p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-neutral-100 mb-6 gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
              <TrendingUp size={15} className="text-[#166534]" /> Monthly Gross Sales vs Target
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Monthly breakdown in BDT (excluding canceled &amp; returned orders)
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-neutral-800">
              <span className="w-3 h-3 bg-[#166534] rounded-xs" /> Actual Revenue
            </span>
            <span className="flex items-center gap-1.5 text-neutral-500">
              <span className="w-3 h-3 bg-neutral-300 rounded-xs" /> Target (+10%)
            </span>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={revenueData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f1" />
              <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val) =>
                  val >= 1000 ? `৳${(val / 1000).toFixed(1)}k` : `৳${val}`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  borderRadius: "4px",
                  border: "none",
                  color: "#fff",
                  fontSize: "11px",
                }}
                formatter={(val: any) => [`৳ ${Number(val).toLocaleString()}`, "Amount"]}
              />
              <Bar dataKey="target" fill="#e5e7eb" radius={[3, 3, 0, 0]} />
              <Bar dataKey="revenue" fill="#166534" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Share & Delivery Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Share */}
        <div className="lg:col-span-6 bg-white border border-neutral-200/90 p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
              <Layers size={15} className="text-[#166534]" /> Revenue By Category
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Live sales split across product sub-categories
            </p>

            <div className="h-56 w-full mt-4">
              {categoryShare.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryShare}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ percent }) => `${((percent || 0) * 100).toFixed(0)}%`}
                    >
                      {categoryShare.map((entry, index) => (
                        <Cell key={`cat-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#111827",
                        borderRadius: "4px",
                        border: "none",
                        color: "#fff",
                        fontSize: "11px",
                      }}
                      formatter={(val: any, _name: any, props: any) => [
                        `${val}% (৳ ${Number(props?.payload?.revenue ?? 0).toLocaleString()})`,
                        props?.payload?.name || "Revenue Share",
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-neutral-400">
                  No category sales recorded yet.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-neutral-100 text-xs">
            {categoryShare.length > 0 ? (
              categoryShare.map((cat, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-neutral-700 font-medium">{cat.name}</span>
                  </span>
                  <span className="font-bold text-neutral-900">
                    {cat.value}% (৳ {cat.revenue.toLocaleString()})
                  </span>
                </div>
              ))
            ) : (
              <div className="text-neutral-400 text-center">
                Category breakdown will populate as orders are placed.
              </div>
            )}
          </div>
        </div>

        {/* Courier Shipping Volume */}
        <div className="lg:col-span-6 bg-white border border-neutral-200/90 p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
              <Truck size={15} className="text-[#166534]" /> Delivery Geography Distribution
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Inside Dhaka (৳70) vs Outside Dhaka (৳130) order volume &amp; revenue
            </p>

            <div className="space-y-5 mt-6">
              {deliveryData.map((del, i) => {
                const totalDeliveryOrders = deliveryData.reduce((s, d) => s + d.orders, 0);
                const percentage =
                  totalDeliveryOrders > 0
                    ? Math.round((del.orders / totalDeliveryOrders) * 100)
                    : 0;
                return (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-neutral-800">{del.name}</span>
                      <span className="font-bold text-neutral-900">
                        {del.orders} orders ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${i === 0 ? "bg-[#166534]" : "bg-[#111827]"}`}
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>
                    <div className="text-[11px] text-neutral-500 flex justify-between">
                      <span>Generated Revenue</span>
                      <span className="font-semibold text-neutral-800">
                        ৳ {del.revenue.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-[#faf6f2] border border-[#e8ded6] mt-6 rounded-xs text-xs text-neutral-700">
            <strong>Fulfillment SLA:</strong> Inside Dhaka standard delivery is 24–48 hours. Outside Dhaka express delivery across 64 districts takes 48–96 hours.
          </div>
        </div>
      </div>
    </div>
  );
}
