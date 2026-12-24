
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  getAdminProductStats,
  apiRequest,
} from "../../../lib/api";
import { useAdmin } from "../../../context/AdminContext";

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const statusColors = {
  PLACED: "bg-blue-500/10 text-blue-600",
  CONFIRMED: "bg-indigo-500/10 text-indigo-600",
  PROCESSING: "bg-amber-500/10 text-amber-700",
  SHIPPED: "bg-purple-500/10 text-purple-600",
  DELIVERED: "bg-emerald-500/10 text-emerald-600",
  CANCELLED: "bg-red-500/10 text-red-600",
};

function StatCard({ title, value, detail, icon, accent, loading }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div
        className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-[0.07]"
        style={{ backgroundColor: accent }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-[var(--muted)]">
            {title}
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            {loading ? "..." : value}
          </h2>

          <p className="mt-2 text-[10px] text-[var(--muted)]">
            {detail}
          </p>
        </div>

        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl text-xl"
          style={{
            backgroundColor: `${accent}18`,
            color: accent,
          }}
        >
          {icon}
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}

function SalesChart({ data }) {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      label: date.toLocaleDateString("en-PK", { month: "short" }),
    };
  });

  const values = months.map((month) => {
    const match = data?.find(
      (item) =>
        item._id.year === month.year &&
        item._id.month === month.month
    );

    return Number(match?.revenue || 0);
  });

  const max = Math.max(...values, 1);

  return (
    <div>
      <div className="flex h-52 items-end gap-3 sm:gap-5">
        {months.map((month, index) => {
          const height =
            values[index] === 0
              ? 3
              : Math.max(8, (values[index] / max) * 100);

          return (
            <div
              key={`${month.year}-${month.month}`}
              className="flex min-w-0 flex-1 flex-col items-center justify-end gap-3"
            >
              <span className="text-[9px] font-semibold text-[var(--muted)] sm:text-[10px]">
                {values[index]
                  ? values[index] >= 100000
                    ? `${(values[index] / 1000).toFixed(0)}k`
                    : `${(values[index] / 1000).toFixed(1)}k`
                  : "—"}
              </span>

              <div className="flex h-36 w-full items-end justify-center">
                <div
                  className="w-full max-w-12 rounded-t-lg transition-all duration-700"
                  style={{
                    height: `${height}%`,
                    background:
                      "linear-gradient(180deg,#D6B77D 0%,#A98143 100%)",
                    minHeight: "3px",
                  }}
                  title={money(values[index])}
                />
              </div>

              <span className="text-[10px] font-semibold text-[var(--muted)]">
                {month.label}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-[10px] text-[var(--muted)]">
        Revenue from delivered orders only.
      </p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { admin } = useAdmin();

  const [productStats, setProductStats] = useState(null);
  const [orderStats, setOrderStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [productsResponse, ordersResponse] = await Promise.all([
        getAdminProductStats(),
        apiRequest("/orders/admin/stats"),
      ]);

      setProductStats(productsResponse.data);
      setOrderStats(ordersResponse.data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      title: "Total Revenue",
      value: money(orderStats?.totalRevenue),
      detail: "Delivered orders only",
      icon: "₹",
      accent: "#C19A55",
    },
    {
      title: "Total Orders",
      value: orderStats?.totalOrders ?? 0,
      detail: "All customer orders",
      icon: "▣",
      accent: "#3B82F6",
    },
    {
      title: "Total Products",
      value: productStats?.totalProducts ?? 0,
      detail: "Products in database",
      icon: "▦",
      accent: "#8B5CF6",
    },
    {
      title: "Available Stock",
      value: productStats?.totalStock ?? 0,
      detail: "Inventory units",
      icon: "▤",
      accent: "#16A36A",
    },
  ];

  const orderBreakdown = [
    {
      label: "Placed",
      value: orderStats?.placedOrders ?? 0,
      color: "#3B82F6",
    },
    {
      label: "Confirmed",
      value: orderStats?.confirmedOrders ?? 0,
      color: "#6366F1",
    },
    {
      label: "Processing",
      value: orderStats?.processingOrders ?? 0,
      color: "#D59B32",
    },
    {
      label: "Shipped",
      value: orderStats?.shippedOrders ?? 0,
      color: "#9333EA",
    },
    {
      label: "Delivered",
      value: orderStats?.deliveredOrders ?? 0,
      color: "#16A36A",
    },
    {
      label: "Cancelled",
      value: orderStats?.cancelledOrders ?? 0,
      color: "#DC2626",
    },
  ];

  const totalBreakdown = orderBreakdown.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const recentOrders = orderStats?.recentOrders || [];

  const inventory = useMemo(
    () => ({
      active: productStats?.activeProducts ?? 0,
      featured: productStats?.featuredProducts ?? 0,
      inactive: productStats?.inactiveProducts ?? 0,
    }),
    [productStats]
  );

  return (
    <div className="space-y-7 pb-12">
      {/* Premium Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#172033] p-6 text-white shadow-xl sm:p-9">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#D6B77D]/20" />
        <div className="absolute -right-5 -top-10 h-48 w-48 rounded-full border border-[#D6B77D]/20" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D6B77D]">
              MAZHAR SHAWL CENTER
            </p>

            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
              Dashboard Overview
            </h1>

            <p className="mt-3 text-sm text-white/60">
              Welcome back, {admin?.name || "Administrator"}.
              Here's your store performance.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/admin/products"
                className="rounded-xl bg-[#D6B77D] px-5 py-3 text-xs font-bold text-[#172033] transition hover:bg-[#E6C991]"
              >
                Manage Products →
              </Link>

              <Link
                href="/admin/orders"
                className="rounded-xl border border-white/20 px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                View Orders →
              </Link>
            </div>
          </div>

          <button
            onClick={loadDashboard}
            disabled={loading}
            className="rounded-xl border border-[#D6B77D]/40 bg-[#D6B77D]/10 px-5 py-3 text-xs font-semibold text-[#E6C991] transition hover:bg-[#D6B77D]/20 disabled:opacity-50"
          >
            ↻ Refresh Dashboard
          </button>
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={loadDashboard}
            className="ml-3 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Stats */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.title} {...card} loading={loading} />
        ))}
      </section>

      {/* Charts and Order Status */}
      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">
                Revenue Performance
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Last six months
              </p>
            </div>

            <span className="rounded-lg bg-[#C19A55]/10 px-3 py-2 text-[10px] font-bold text-[#B38A45]">
              DELIVERED SALES
            </span>
          </div>

          <div className="mt-5">
            {loading ? (
              <div className="h-52 animate-pulse rounded-xl bg-[var(--background)]" />
            ) : (
              <SalesChart data={orderStats?.monthlySales} />
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold">Order Status</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Current order distribution
          </p>

          <div className="mt-6 space-y-5">
            {orderBreakdown.map((item) => {
              const percentage = totalBreakdown
                ? (item.value / totalBreakdown) * 100
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-semibold">{item.label}</span>
                    <span className="text-[var(--muted)]">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-[var(--background)]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 border-t border-[var(--border)] pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--muted)]">
                Total orders
              </span>
              <strong>{orderStats?.totalOrders ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="text-lg font-bold">Recent Orders</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Latest customer transactions
            </p>
          </div>

          <Link
            href="/admin/orders"
            className="text-xs font-bold text-[#B38A45] hover:underline"
          >
            View All Orders →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-xl bg-[var(--background)]"
              />
            ))}
          </div>
        ) : recentOrders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-[var(--background)]">
                <tr>
                  {[
                    "ORDER ID",
                    "CUSTOMER",
                    "DATE",
                    "AMOUNT",
                    "STATUS",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-[10px] font-bold tracking-wider text-[var(--muted)]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-t border-[var(--border)] transition hover:bg-[var(--background)]"
                  >
                    <td className="px-5 py-4 text-xs font-bold text-[#B38A45]">
                      {order.orderNumber}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-xs font-semibold">
                        {order.customer?.name}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--muted)]">
                        {order.customer?.phone}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-xs text-[var(--muted)]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-xs font-bold">
                      {money(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-[9px] font-bold ${
                          statusColors[order.orderStatus] || ""
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-8 text-center text-sm text-[var(--muted)]">
            No customer orders available yet.
          </p>
        )}
      </section>

      {/* Inventory Overview */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Active Products",
            value: inventory.active,
            icon: "✓",
          },
          {
            label: "Featured Products",
            value: inventory.featured,
            icon: "★",
          },
          {
            label: "Inactive Products",
            value: inventory.inactive,
            icon: "◉",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
          >
            <div>
              <p className="text-xs text-[var(--muted)]">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-bold">
                {loading ? "..." : item.value}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C19A55]/10 text-xl text-[#B38A45]">
              {item.icon}
            </div>
          </div>
        ))}
      </section>

      <p className="pb-2 text-center text-[10px] text-[var(--muted)]">
        MAZHAR SHAWL CENTER · ADMIN ANALYTICS
      </p>
    </div>
  );
}
