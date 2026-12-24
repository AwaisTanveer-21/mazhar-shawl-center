
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const CART_KEY = "mazhar-cart";

const inputClass =
  "w-full rounded-xl border border-[#e5ded3] bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#a7834d] focus:ring-2 focus:ring-[#d6b77d]/20";

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    area: "",
    address: "",
    paymentMethod: "COD",
  });

  useEffect(() => {
    function loadCart() {
      setCart(readCart());
    }

    loadCart();

    window.addEventListener("mazhar-cart-updated", loadCart);
    window.addEventListener("storage", loadCart);

    return () => {
      window.removeEventListener("mazhar-cart-updated", loadCart);
      window.removeEventListener("storage", loadCart);
    };
  }, []);

  const subtotal = useMemo(() => {
    return cart.reduce(
      (sum, item) =>
        sum +
        Number(item.price || 0) *
          Number(item.quantity || 0),
      0
    );
  }, [cart]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function copyOrderNumber() {
    if (!success?.orderNumber) return;

    try {
      await navigator.clipboard.writeText(success.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Order number copy nahi ho saka. Manually copy kar lein.");
    }
  }

  async function placeOrder(event) {
    event.preventDefault();
    setError("");

    const currentCart = readCart();
    setCart(currentCart);

    if (!currentCart.length) {
      setError("Your cart is empty. Please add products first.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.city.trim() ||
      !form.area.trim() ||
      !form.address.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    const items = currentCart.map((item) => ({
      productId: item.productId,
      quantity: Number(item.quantity),
      color: item.color || "",
    }));

    if (
      items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      )
    ) {
      setError(
        "Your cart contains invalid products. Please remove them and add the products again."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: {
            name: form.name.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
          },
          shippingAddress: {
            city: form.city.trim(),
            area: form.area.trim(),
            address: form.address.trim(),
          },
          paymentMethod: "COD",
          items,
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
          result.message || "Unable to place your order."
        );
      }

      const orderData = result?.data || result;

      if (!orderData?.orderNumber) {
        throw new Error(
          "Order response was incomplete. Please contact support."
        );
      }

      setSuccess(orderData);

      localStorage.removeItem(CART_KEY);
      window.dispatchEvent(new Event("mazhar-cart-updated"));
      setCart([]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <main className="min-h-screen bg-[#f7f5f0] px-4 py-12 text-[#172033] sm:py-20">
        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-[28px] border border-[#e8decc] bg-white shadow-[0_20px_70px_rgba(23,32,51,0.08)]">
            <div className="bg-[#172033] px-6 py-12 text-center text-white sm:px-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#d6b77d]/40 bg-[#d6b77d]/10 text-4xl text-[#d6b77d]">
                ✓
              </div>

              <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d6b77d]">
                Mazhar Shawl Center
              </p>

              <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                Order Confirmed!
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/65">
                Thank you for shopping with us. Your order has
                been successfully submitted.
              </p>
            </div>

            <div className="p-6 sm:p-10">
              <div className="rounded-2xl border border-[#e9e1d4] bg-[#faf9f6] p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#93836a]">
                  Order Number
                </p>

                <p className="mt-3 break-all text-lg font-bold tracking-wide sm:text-xl">
                  {success.orderNumber}
                </p>

                <button
                  type="button"
                  onClick={copyOrderNumber}
                  className="mt-4 rounded-lg border border-[#d9c7a8] px-4 py-2 text-xs font-semibold text-[#96713b] transition hover:bg-[#f1e9db]"
                >
                  {copied ? "✓ Copied" : "Copy Order Number"}
                </button>

                <div className="my-6 border-t border-[#e8e0d4]" />

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#8c877f]">
                      Total Amount
                    </p>

                    <p className="mt-2 text-2xl font-bold text-[#a47b39] sm:text-3xl">
                      Rs.{" "}
                      {Number(success.total || 0).toLocaleString("en-PK")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-[#8c877f]">
                      Order Status
                    </p>

                    <p className="mt-2 text-xs font-bold">
                      {success.orderStatus || "PLACED"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[#f7f5f0] p-5">
                <p className="text-sm font-bold">
                  Keep your order number safe
                </p>

                <p className="mt-1 text-xs leading-5 text-[#817d75]">
                  You will need your order number and the same
                  phone number used during checkout to track
                  your delivery.
                </p>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Link
                  href="/track-order"
                  className="flex items-center justify-center rounded-xl bg-[#172033] px-5 py-4 text-sm font-bold text-[#d6b77d] transition hover:-translate-y-0.5"
                >
                  Track Your Order →
                </Link>

                <Link
                  href="/"
                  className="flex items-center justify-center rounded-xl border border-[#d9c7a8] px-5 py-4 text-sm font-bold text-[#8d6a36] transition hover:bg-[#f7f3eb]"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fbf8f3] px-4 py-12 text-[#172033]">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <Link
            href="/cart"
            className="text-sm text-[#96713b] hover:underline"
          >
            ← Back to Cart
          </Link>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-[#a7834d]">
            Mazhar Shawl Center
          </p>

          <h1 className="mt-2 font-serif text-4xl font-bold">
            Secure Checkout
          </h1>

          <p className="mt-2 text-sm text-[#716b64]">
            Enter your delivery details to place your order.
          </p>
        </div>

        {!cart.length ? (
          <div className="rounded-3xl border border-[#e5ded3] bg-white p-10 text-center">
            <h2 className="text-2xl font-bold">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-[#716b64]">
              Add some beautiful shawls before checkout.
            </p>

            <Link
              href="/"
              className="mt-6 inline-block rounded-xl bg-[#172033] px-6 py-3 font-semibold text-[#d6b77d]"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.5fr_0.8fr]">
            <form
              onSubmit={placeOrder}
              className="rounded-3xl border border-[#e5ded3] bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 className="text-xl font-bold">
                Customer Information
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Full Name *
                  <input
                    className={`${inputClass} mt-2`}
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    placeholder="Your full name"
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                </label>

                <label className="text-sm font-medium">
                  Phone Number *
                  <input
                    className={`${inputClass} mt-2`}
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={updateField}
                    placeholder="03XXXXXXXXX"
                    required
                    maxLength={15}
                    autoComplete="tel"
                  />
                </label>

                <label className="text-sm font-medium sm:col-span-2">
                  Email Address
                  <input
                    className={`${inputClass} mt-2`}
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={updateField}
                    placeholder="example@email.com"
                    autoComplete="email"
                  />
                </label>
              </div>

              <h2 className="mt-9 text-xl font-bold">
                Delivery Address
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  City *
                  <input
                    className={`${inputClass} mt-2`}
                    name="city"
                    value={form.city}
                    onChange={updateField}
                    placeholder="Your city"
                    required
                    autoComplete="address-level2"
                  />
                </label>

                <label className="text-sm font-medium">
                  Area *
                  <input
                    className={`${inputClass} mt-2`}
                    name="area"
                    value={form.area}
                    onChange={updateField}
                    placeholder="Area / Town"
                    required
                  />
                </label>

                <label className="text-sm font-medium sm:col-span-2">
                  Complete Address *
                  <textarea
                    className={`${inputClass} mt-2 min-h-28 resize-y`}
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    placeholder="House number, street, nearby landmark..."
                    required
                    maxLength={500}
                    autoComplete="street-address"
                  />
                </label>
              </div>

              <h2 className="mt-9 text-xl font-bold">
                Payment Method
              </h2>

              <div className="mt-5 rounded-2xl border border-[#d6b77d] bg-[#d6b77d]/10 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={form.paymentMethod === "COD"}
                    onChange={updateField}
                    className="mt-1 accent-[#96713b]"
                  />

                  <span>
                    <span className="block text-sm font-semibold">
                      Cash on Delivery
                    </span>

                    <span className="mt-1 block text-xs text-[#716b64]">
                      Pay when your order arrives.
                    </span>
                  </span>
                </label>
              </div>

              <p className="mt-3 text-xs text-[#716b64]">
                EasyPaisa and JazzCash online payment integration
                is not active yet.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-8 w-full rounded-xl bg-[#172033] px-6 py-4 font-semibold text-[#d6b77d] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#263650] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Placing Order..." : "Place Order"}
              </button>
            </form>

            <aside className="h-fit rounded-3xl border border-[#e5ded3] bg-white p-6 shadow-sm lg:sticky lg:top-8">
              <h2 className="text-xl font-bold">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                {cart.map((item, index) => (
                  <div
                    key={item.cartKey || `${item.productId}-${index}`}
                    className="flex items-center gap-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f1ece4]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || "Shawl"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="grid h-full place-items-center font-serif text-2xl text-[#a7834d]">
                          M
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.name || "Premium Shawl"}
                      </p>

                      <p className="mt-1 text-xs text-[#716b64]">
                        Qty: {item.quantity}
                        {item.color ? ` · ${item.color}` : ""}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      Rs.{" "}
                      {(
                        Number(item.price || 0) *
                        Number(item.quantity || 0)
                      ).toLocaleString("en-PK")}
                    </p>
                  </div>
                ))}
              </div>

              <div className="my-6 border-t border-[#e5ded3]" />

              <div className="flex justify-between text-sm">
                <span className="text-[#716b64]">Subtotal</span>
                <span className="font-semibold">
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <div className="mt-3 flex justify-between text-sm">
                <span className="text-[#716b64]">Delivery</span>
                <span className="font-semibold">
                  Calculated by server
                </span>
              </div>

              <div className="my-5 border-t border-[#e5ded3]" />

              <div className="flex justify-between text-lg font-bold">
                <span>Estimated Total</span>
                <span>
                  Rs. {subtotal.toLocaleString("en-PK")}
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#716b64]">
                Final total is calculated by the server using
                current product prices and the configured
                delivery fee.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
