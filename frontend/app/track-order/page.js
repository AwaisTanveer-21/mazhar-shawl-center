
"use client";

import { useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const formatPrice = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-PK")}`;

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const STATUS_STEPS = [
  {
    value: "PLACED",
    title: "Order Placed",
    description: "Your order has been received.",
  },
  {
    value: "CONFIRMED",
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
  },
  {
    value: "PROCESSING",
    title: "Processing",
    description: "Your shawls are being prepared.",
  },
  {
    value: "SHIPPED",
    title: "Shipped",
    description: "Your order is on its way.",
  },
  {
    value: "DELIVERED",
    title: "Delivered",
    description: "Your order has been delivered.",
  },
];

const statusStyles = {
  PLACED: "bg-blue-500/10 text-blue-600",
  CONFIRMED: "bg-indigo-500/10 text-indigo-600",
  PROCESSING: "bg-amber-500/10 text-amber-700",
  SHIPPED: "bg-purple-500/10 text-purple-600",
  DELIVERED: "bg-emerald-500/10 text-emerald-600",
  CANCELLED: "bg-red-500/10 text-red-600",
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trackOrder = async (event) => {
    event.preventDefault();

    setError("");
    setOrder(null);

    const cleanOrderNumber = orderNumber.trim();
    const cleanPhone = phone.trim();

    if (!cleanOrderNumber || !cleanPhone) {
      setError("Please enter your order number and phone number.");
      return;
    }

    if (!/^[0-9+\-\s]{10,15}$/.test(cleanPhone)) {
      setError("Please enter a valid phone number.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/orders/track`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderNumber: cleanOrderNumber,
          phone: cleanPhone,
        }),
      });

      let result;

      try {
        result = await response.json();
      } catch {
        throw new Error("Server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to find your order."
        );
      }

      const orderData = result?.data || result;

      if (!orderData?.orderNumber) {
        throw new Error("Order information is incomplete.");
      }

      if (!Array.isArray(orderData.items)) {
        orderData.items = [];
      }

      setOrder(orderData);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const currentStep = order
    ? STATUS_STEPS.findIndex(
        (step) => step.value === order.orderStatus
      )
    : -1;

  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#172033]">
      <header className="border-b border-[#E8E0D2] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#172033] text-2xl font-bold text-[#D6B77D]">
              M
            </div>

            <div>
              <p className="text-sm font-bold tracking-wide">
                MAZHAR
              </p>

              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#B38A45]">
                Shawl Center
              </p>
            </div>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-[#8A7149] transition hover:text-[#172033]"
          >
            Continue Shopping →
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="mb-10 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#B38A45]">
            MAZHAR SHAWL CENTER
          </p>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Track Your Order
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#77766F]">
            Enter your order details below to check the latest
            status of your shawl delivery.
          </p>

          <div className="mx-auto mt-6 h-px w-20 bg-[#C19A55]" />
        </section>

        <section className="mx-auto max-w-xl rounded-3xl border border-[#E6DDCE] bg-white p-6 shadow-[0_15px_50px_rgba(23,32,51,0.06)] sm:p-8">
          <div className="mb-6">
            <h2 className="text-lg font-bold">
              Find Your Order
            </h2>

            <p className="mt-2 text-xs leading-5 text-[#88857F]">
              Both details must match the information you provided
              during checkout.
            </p>
          </div>

          <form onSubmit={trackOrder} className="space-y-5">
            <label className="block">
              <span className="mb-2 block text-xs font-bold">
                Order Number
              </span>

              <input
                type="text"
                value={orderNumber}
                onChange={(event) =>
                  setOrderNumber(event.target.value)
                }
                placeholder="Example: MSC-123456789-1234"
                required
                maxLength={100}
                className="w-full rounded-xl border border-[#E6E0D6] bg-[#FAF9F6] px-4 py-3.5 text-sm outline-none transition focus:border-[#B38A45] focus:ring-2 focus:ring-[#C19A55]/10"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-bold">
                Phone Number
              </span>

              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value)
                }
                placeholder="03XXXXXXXXX"
                maxLength={15}
                required
                autoComplete="tel"
                className="w-full rounded-xl border border-[#E6E0D6] bg-[#FAF9F6] px-4 py-3.5 text-sm outline-none transition focus:border-[#B38A45] focus:ring-2 focus:ring-[#C19A55]/10"
              />

              <span className="mt-2 block text-[10px] text-[#96928B]">
                Use the same phone number entered during checkout.
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs leading-5 text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#172033] px-5 py-4 text-sm font-bold text-[#D6B77D] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#24334C] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Searching Order..." : "Track My Order →"}
            </button>
          </form>
        </section>

        {order && (
          <section className="mx-auto mt-8 max-w-3xl space-y-5">
            <div className="rounded-3xl bg-[#172033] p-6 text-white shadow-xl sm:p-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D6B77D]">
                ORDER FOUND
              </p>

              <h2 className="mt-3 break-all text-xl font-bold sm:text-2xl">
                {order.orderNumber}
              </h2>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] text-white/50">
                    Order Date
                  </p>

                  <p className="mt-1 text-xs font-semibold">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-[10px] font-bold ${
                    statusStyles[order.orderStatus] ||
                    "bg-white/10 text-white"
                  }`}
                >
                  {order.orderStatus || "UNKNOWN"}
                </span>
              </div>
            </div>

            {order.orderStatus === "CANCELLED" && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                This order has been cancelled. Please contact the store
                if you need further assistance.
              </div>
            )}

            {order.orderStatus !== "CANCELLED" && (
              <div className="rounded-3xl border border-[#E6DDCE] bg-white p-6 shadow-sm sm:p-8">
                <h3 className="text-lg font-bold">
                  Delivery Progress
                </h3>

                <p className="mt-2 text-xs text-[#88857F]">
                  Follow your order through each stage.
                </p>

                {currentStep === -1 ? (
                  <p className="mt-6 rounded-xl bg-[#F7F5F0] p-4 text-sm text-[#77766F]">
                    Current status: {order.orderStatus || "Unknown"}.
                    Tracking timeline is not available for this status.
                  </p>
                ) : (
                  <div className="mt-8 space-y-0">
                    {STATUS_STEPS.map((step, index) => {
                      const completed = index <= currentStep;
                      const active = index === currentStep;

                      return (
                        <div
                          key={step.value}
                          className="relative flex gap-4 pb-8 last:pb-0"
                        >
                          {index !== STATUS_STEPS.length - 1 && (
                            <div
                              className={`absolute left-[13px] top-7 h-full w-[2px] ${
                                index < currentStep
                                  ? "bg-[#B38A45]"
                                  : "bg-[#E9E5DD]"
                              }`}
                            />
                          )}

                          <div
                            className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                              completed
                                ? "border-[#B38A45] bg-[#B38A45] text-white"
                                : "border-[#E5E0D7] bg-white text-[#A8A39B]"
                            }`}
                          >
                            {completed ? "✓" : index + 1}
                          </div>

                          <div>
                            <p
                              className={`text-sm font-bold ${
                                active
                                  ? "text-[#A47B39]"
                                  : completed
                                    ? "text-[#172033]"
                                    : "text-[#AAA59D]"
                              }`}
                            >
                              {step.title}
                            </p>

                            <p className="mt-1 text-xs text-[#8A8780]">
                              {step.description}
                            </p>

                            {active && (
                              <span className="mt-2 inline-block text-[9px] font-bold uppercase tracking-wider text-[#B38A45]">
                                Current Status
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-3xl border border-[#E6DDCE] bg-white p-6 shadow-sm sm:p-8">
              <h3 className="text-lg font-bold">
                Your Purchased Items
              </h3>

              {order.items.length === 0 ? (
                <p className="mt-5 text-sm text-[#88857F]">
                  Product details are not available.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {order.items.map((item, index) => (
                    <div
                      key={`${item.productId || item.name}-${index}`}
                      className="flex items-center gap-4 border-b border-[#EEEAE3] pb-4 last:border-0 last:pb-0"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#F5F1E9]">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || "Shawl"}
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
                          {item.name || "Premium Shawl"}
                        </p>

                        <p className="mt-1 text-xs text-[#88857F]">
                          Quantity: {item.quantity}
                          {item.color ? ` · ${item.color}` : ""}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-bold">
                        {formatPrice(
                          Number(item.price || 0) *
                          Number(item.quantity || 0)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 space-y-3 border-t border-[#EAE5DC] pt-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#858179]">Subtotal</span>
                  <span className="font-semibold">
                    {formatPrice(order.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#858179]">Delivery Fee</span>
                  <span className="font-semibold">
                    {formatPrice(order.deliveryFee)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-[#EAE5DC] pt-4 text-lg font-bold">
                  <span>Total</span>
                  <span className="text-[#A47B39]">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#F7F5F0] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A8B6F]">
                  Payment Information
                </p>

                <div className="mt-3 flex flex-wrap justify-between gap-3 text-xs">
                  <span>
                    Method:{" "}
                    <strong>{order.paymentMethod || "Not available"}</strong>
                  </span>

                  <span>
                    Status:{" "}
                    <strong>{order.paymentStatus || "Not available"}</strong>
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        <p className="mt-10 text-center text-[10px] tracking-wider text-[#99948B]">
          MAZHAR SHAWL CENTER · CUSTOMER ORDER TRACKING
        </p>
      </div>
    </main>
  );
}
