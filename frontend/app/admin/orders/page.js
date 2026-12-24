
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../../../lib/api";

const STATUSES = [
  "ALL",
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const STATUS_STYLES = {
  PLACED: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  CONFIRMED: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
  PROCESSING: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  SHIPPED: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  DELIVERED: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  CANCELLED: "bg-red-500/10 text-red-600 border-red-500/20",
};

const PAYMENT_STYLES = {
  PAID: "text-emerald-600 bg-emerald-500/10",
  PENDING: "text-amber-700 bg-amber-500/10",
  FAILED: "text-red-600 bg-red-500/10",
};

const money = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;

const dateFormat = (value) =>
  new Date(value).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const dateTimeFormat = (value) =>
  new Date(value).toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function Icon({ name, size = 20 }) {
  const paths = {
    orders: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 8h10M7 12h10M7 16h6" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    processing: (
      <>
        <path d="M12 3v3m0 12v3M3 12h3m12 0h3" />
        <circle cx="12" cy="12" r="6" />
      </>
    ),
    delivered: (
      <>
        <path d="m5 12 4 4L19 6" />
        <circle cx="12" cy="12" r="10" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10m-7 6h4" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    phone: (
      <path d="M5 3h4l2 5-2.5 2a14 14 0 0 0 5.5 5.5l2-2.5 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" />
    ),
    arrow: <path d="m9 18 6-6-6-6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold tracking-wider ${
        STATUS_STYLES[status] || ""
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function StatCard({ title, value, subtitle, icon, accent }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div
        className="absolute -right-7 -top-7 h-24 w-24 rounded-full opacity-[0.07]"
        style={{ backgroundColor: accent }}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[var(--muted)]">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)]">
            {value}
          </h3>

          <p className="mt-2 text-[11px] text-[var(--muted)]">
            {subtitle}
          </p>
        </div>

        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `${accent}15`,
            color: accent,
          }}
        >
          <Icon name={icon} size={22} />
        </div>
      </div>

      <div
        className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalOrders: 0,
    totalPages: 1,
  });

  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        status,
        search,
      });

      const result = await apiRequest(
        `/orders/admin?${params.toString()}`
      );

      setOrders(result.data || []);
      setPagination(
        result.pagination || {
          totalOrders: 0,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    const timer = setTimeout(loadOrders, 350);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const stats = useMemo(() => {
    return {
      total: pagination.totalOrders,
      placed: orders.filter((o) => o.orderStatus === "PLACED").length,
      processing: orders.filter(
        (o) =>
          o.orderStatus === "PROCESSING" ||
          o.orderStatus === "CONFIRMED"
      ).length,
      delivered: orders.filter((o) => o.orderStatus === "DELIVERED").length,
    };
  }, [orders, pagination.totalOrders]);

  const changeStatus = async (order, newStatus) => {
    if (newStatus === order.orderStatus) return;

    if (
      newStatus === "CANCELLED" &&
      !window.confirm(
        "Cancel this order? Its product stock will be restored."
      )
    ) {
      return;
    }

    try {
      setUpdatingId(order._id);
      setError("");

      await apiRequest(`/orders/admin/${order._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      if (selectedOrder?._id === order._id) {
        setSelectedOrder({
          ...selectedOrder,
          orderStatus: newStatus,
        });
      }

      await loadOrders();
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const startIndex =
    pagination.totalOrders === 0 ? 0 : (page - 1) * 10 + 1;

  const endIndex = Math.min(
    page * 10,
    pagination.totalOrders
  );

  return (
    <div className="space-y-7 pb-12 text-[var(--foreground)]">
      {/* PAGE HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-[#172033] p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-[#D5B77D]/20" />
        <div className="absolute -right-5 -top-10 h-44 w-44 rounded-full border border-[#D5B77D]/20" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <span className="h-1.5 w-7 rounded-full bg-[#D5B77D]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D5B77D]">
                Mazhar Shawl Center
              </p>
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Orders Management
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
              Manage customer purchases, monitor order progress and
              maintain a seamless shopping experience.
            </p>
          </div>

          <button
            onClick={loadOrders}
            disabled={loading}
            className="flex w-fit items-center gap-2 rounded-xl border border-[#D5B77D]/40 bg-[#D5B77D]/10 px-5 py-3 text-xs font-semibold text-[#E8D3A9] transition hover:bg-[#D5B77D]/20 disabled:opacity-50"
          >
            <Icon name="refresh" size={16} />
            Refresh Orders
          </button>
        </div>

        <div className="relative z-10 mt-7 flex flex-wrap items-center gap-2 text-[10px] text-white/50">
          <span>Dashboard</span>
          <span>/</span>
          <span className="text-[#D5B77D]">Orders</span>
          <span className="ml-auto">
            Live database records
          </span>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="TOTAL ORDERS"
          value={stats.total}
          subtitle="All matching database orders"
          icon="orders"
          accent="#C19A55"
        />

        <StatCard
          title="NEW ORDERS"
          value={stats.placed}
          subtitle="Placed on this page"
          icon="pending"
          accent="#3B82F6"
        />

        <StatCard
          title="IN PROGRESS"
          value={stats.processing}
          subtitle="Confirmed and processing"
          icon="processing"
          accent="#D59B32"
        />

        <StatCard
          title="DELIVERED"
          value={stats.delivered}
          subtitle="Delivered on this page"
          icon="delivered"
          accent="#16A36A"
        />
      </section>

      {/* FILTER SECTION */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold">
              Order Overview
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Search and filter customer orders.
            </p>
          </div>

          <span className="rounded-lg border border-[#C19A55]/30 bg-[#C19A55]/10 px-3 py-2 text-[10px] font-bold tracking-wider text-[#B38A45]">
            ORDER RECORDS
          </span>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_220px]">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
              <Icon name="search" size={19} />
            </span>

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search by order ID, customer name or phone..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-[#C19A55]"
            />
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted)]">
              <Icon name="filter" size={18} />
            </span>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--background)] py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[#C19A55]"
            >
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === "ALL" ? "All Order Status" : item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4">
          <p className="text-xs text-[var(--muted)]">
            Showing{" "}
            <strong className="text-[var(--foreground)]">
              {orders.length}
            </strong>{" "}
            orders on this page
          </p>

          <button
            onClick={() => {
              setSearch("");
              setStatus("ALL");
              setPage(1);
            }}
            className="text-xs font-semibold text-[#B38A45] transition hover:text-[#D5B77D]"
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* ORDERS TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
          <div>
            <h2 className="text-base font-bold">Recent Orders</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Customer order history and payment details.
            </p>
          </div>

          <span className="rounded-lg bg-[var(--background)] px-3 py-2 text-xs text-[var(--muted)]">
            {pagination.totalOrders} Total
          </span>
        </div>

        {loading ? (
          <div className="space-y-4 p-8">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-xl bg-[var(--background)]"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C19A55]/10 text-[#B38A45]">
              <Icon name="orders" size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold">
              No Orders Found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
              There are no orders matching your current search or filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                  {[
                    "ORDER DETAILS",
                    "CUSTOMER",
                    "ORDER DATE",
                    "TOTAL AMOUNT",
                    "PAYMENT",
                    "STATUS",
                    "ACTION",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-[10px] font-bold tracking-[0.12em] text-[var(--muted)]"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr
                    key={order._id}
                    className="group border-b border-[var(--border)] last:border-0 transition hover:bg-[var(--background)]"
                  >
                    <td className="px-5 py-5">
                      <p className="text-xs font-bold text-[#B38A45]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--muted)]">
                        {order.items?.length || 0} Product(s)
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <p className="text-sm font-semibold">
                        {order.customer?.name}
                      </p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {order.customer?.phone}
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <p className="text-xs font-medium">
                        {dateFormat(order.createdAt)}
                      </p>
                      <p className="mt-1 text-[10px] text-[var(--muted)]">
                        {new Date(order.createdAt).toLocaleTimeString(
                          "en-PK",
                          { hour: "2-digit", minute: "2-digit" }
                        )}
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <p className="text-sm font-bold">
                        {money(order.total)}
                      </p>
                    </td>

                    <td className="px-5 py-5">
                      <p className="text-xs font-semibold">
                        {order.paymentMethod}
                      </p>
                      <span
                        className={`mt-1 inline-flex rounded-md px-2 py-1 text-[9px] font-bold ${
                          PAYMENT_STYLES[order.paymentStatus] || ""
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <StatusBadge status={order.orderStatus} />
                    </td>

                    <td className="px-5 py-5">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-[#C19A55] hover:bg-[#C19A55]/10 hover:text-[#B38A45]"
                      >
                        <Icon name="eye" size={15} />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
        {!loading && orders.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] px-5 py-4">
            <p className="text-xs text-[var(--muted)]">
              Showing {startIndex}–{endIndex} of{" "}
              {pagination.totalOrders} orders
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-[#C19A55] disabled:opacity-30"
              >
                Previous
              </button>

              <span className="rounded-lg bg-[#172033] px-3 py-2 text-xs font-bold text-[#D5B77D]">
                {page}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((value) => value + 1)}
                className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold transition hover:border-[#C19A55] disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B1220]/75 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="relative overflow-hidden bg-[#172033] p-6 text-white sm:p-8">
              <div className="absolute -right-10 -top-14 h-40 w-40 rounded-full border border-[#D5B77D]/20" />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D5B77D]">
                    MAZHAR SHAWL CENTER
                  </p>

                  <h2 className="mt-3 text-xl font-bold sm:text-2xl">
                    Order Details
                  </h2>

                  <p className="mt-2 break-all text-xs text-white/60">
                    {selectedOrder.orderNumber}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl border border-white/20 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
                >
                  <Icon name="close" size={19} />
                </button>
              </div>

              <div className="relative mt-6">
                <StatusBadge status={selectedOrder.orderStatus} />
              </div>
            </div>

            <div className="space-y-7 p-5 sm:p-8">
              {/* Customer and Address */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B38A45]">
                    Customer Information
                  </p>

                  <p className="mt-4 text-base font-bold">
                    {selectedOrder.customer?.name}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-sm text-[var(--muted)]">
                    <Icon name="phone" size={15} />
                    {selectedOrder.customer?.phone}
                  </div>

                  <p className="mt-3 break-all text-xs text-[var(--muted)]">
                    {selectedOrder.customer?.email || "No email provided"}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B38A45]">
                    Shipping Address
                  </p>

                  <div className="mt-4 flex items-start gap-2">
                    <span className="mt-0.5 text-[#B38A45]">
                      <Icon name="location" size={17} />
                    </span>

                    <div>
                      <p className="font-bold">
                        {selectedOrder.shippingAddress?.city}
                      </p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {selectedOrder.shippingAddress?.area}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {selectedOrder.shippingAddress?.address}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Products */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">Purchased Products</h3>
                  <span className="text-xs text-[var(--muted)]">
                    {selectedOrder.items?.length || 0} item(s)
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedOrder.items?.map((item, index) => (
                    <div
                      key={`${item.product}-${index}`}
                      className="flex items-center gap-3 rounded-2xl border border-[var(--border)] p-3 sm:gap-4 sm:p-4"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--background)]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-2xl">
                            🧣
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold">
                          {item.name}
                        </p>

                        <p className="mt-1 text-xs text-[var(--muted)]">
                          Qty: {item.quantity}
                          {item.color ? ` · ${item.color}` : ""}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--muted)]">
                          {money(item.price)} per item
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-bold">
                        {money(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5">
                <h3 className="font-bold">Payment Summary</h3>

                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">Subtotal</span>
                    <span className="font-semibold">
                      {money(selectedOrder.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">
                      Delivery Fee
                    </span>
                    <span className="font-semibold">
                      {money(selectedOrder.deliveryFee)}
                    </span>
                  </div>

                  <div className="border-t border-[var(--border)] pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount</span>
                      <span className="text-[#B38A45]">
                        {money(selectedOrder.total)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <div className="rounded-xl border border-[var(--border)] px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      Payment Method
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {selectedOrder.paymentMethod}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[var(--border)] px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                      Payment Status
                    </p>
                    <p className="mt-1 text-sm font-bold">
                      {selectedOrder.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Update */}
              <div className="rounded-2xl border border-[#C19A55]/30 bg-[#C19A55]/5 p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#B38A45]">
                  Order Operations
                </p>

                <h3 className="mt-2 font-bold">
                  Update Order Status
                </h3>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  Update the current delivery progress of this order.
                </p>

                <select
                  value={selectedOrder.orderStatus}
                  disabled={
                    updatingId === selectedOrder._id ||
                    ["CANCELLED", "DELIVERED"].includes(
                      selectedOrder.orderStatus
                    )
                  }
                  onChange={(event) =>
                    changeStatus(selectedOrder, event.target.value)
                  }
                  className="mt-4 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold outline-none focus:border-[#C19A55] disabled:opacity-50"
                >
                  {STATUSES.filter((item) => item !== "ALL").map(
                    (item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    )
                  )}
                </select>

                {updatingId === selectedOrder._id && (
                  <p className="mt-3 text-xs text-[#B38A45]">
                    Updating order...
                  </p>
                )}

                {["CANCELLED", "DELIVERED"].includes(
                  selectedOrder.orderStatus
                ) && (
                  <p className="mt-3 text-xs text-[var(--muted)]">
                    This order has reached a final status and cannot be changed.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap justify-between gap-3 border-t border-[var(--border)] pt-5">
                <p className="text-[10px] text-[var(--muted)]">
                  Created: {dateTimeFormat(selectedOrder.createdAt)}
                </p>

                <button
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl bg-[#172033] px-6 py-3 text-xs font-bold text-[#D5B77D] transition hover:bg-[#263752]"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
