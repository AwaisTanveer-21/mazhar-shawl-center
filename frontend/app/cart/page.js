
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CART_KEY = "mazhar-cart";

function getCartKey(item) {
  return (
    item.cartKey ||
    `${item.productId || item.slug || item.name}-${item.color || ""}`
  );
}

function normalizeCart(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter((item) => item && typeof item === "object")
    .map((item) => {
      const stock = Math.max(0, Number(item.stock) || 0);
      const quantity = Math.max(
        1,
        Math.floor(Number(item.quantity) || 1)
      );

      return {
        ...item,
        cartKey: getCartKey(item),
        price: Math.max(0, Number(item.price) || 0),
        stock,
        quantity: stock > 0 ? Math.min(quantity, stock) : quantity,
      };
    });
}

export default function CartPage() {
  const [cart, setCart] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    function loadCart() {
      try {
        const saved = JSON.parse(
          localStorage.getItem(CART_KEY) || "[]"
        );

        setCart(normalizeCart(saved));
      } catch {
        setCart([]);
      }

      setLoaded(true);
    }

    loadCart();

    window.addEventListener("mazhar-cart-updated", loadCart);
    window.addEventListener("storage", loadCart);

    return () => {
      window.removeEventListener("mazhar-cart-updated", loadCart);
      window.removeEventListener("storage", loadCart);
    };
  }, []);

  function saveCart(updatedCart) {
    const normalized = normalizeCart(updatedCart);

    setCart(normalized);

    try {
      localStorage.setItem(CART_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event("mazhar-cart-updated"));
    } catch {
      console.error("Unable to save shopping cart.");
    }
  }

  function updateQuantity(cartKey, change) {
    const updatedCart = cart.map((item) => {
      if (getCartKey(item) !== cartKey) return item;

      const currentQuantity = Math.max(
        1,
        Math.floor(Number(item.quantity) || 1)
      );

      const stock = Math.max(0, Number(item.stock) || 0);

      const nextQuantity = Math.max(
        1,
        Math.min(
          stock > 0 ? stock : currentQuantity,
          currentQuantity + change
        )
      );

      return {
        ...item,
        quantity: nextQuantity,
      };
    });

    saveCart(updatedCart);
  }

  function removeItem(cartKey) {
    saveCart(
      cart.filter((item) => getCartKey(item) !== cartKey)
    );
  }

  function clearCart() {
    saveCart([]);
  }

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const totalItems = cart.reduce(
    (total, item) =>
      total + Number(item.quantity || 1),
    0
  );

  if (!loaded) {
    return (
      <main className="cart-state">
        <div className="cart-loader" />
        <p>Preparing your shopping bag...</p>

        <style jsx>{`
          .cart-state {
            min-height: 65vh;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 15px;
            background: var(--background);
            color: var(--muted);
          }

          .cart-loader {
            width: 38px;
            height: 38px;
            border: 3px solid var(--border);
            border-top-color: #b28c4e;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="cart-page">
      <div className="cart-container">
        <header className="cart-heading">
          <div className="cart-eyebrow">
            <span />
            MAZHAR SHAWL CENTER
            <span />
          </div>

          <h1>
            Your Shopping
            <span> Bag.</span>
          </h1>

          <p>
            Your selected pieces of timeless elegance.
          </p>
        </header>

        {cart.length === 0 ? (
          <section className="empty-cart">
            <div className="empty-cart-icon">♡</div>

            <h2>Your shopping bag is waiting.</h2>

            <p>
              You haven't added any shawls yet.
              Explore our collection and discover something beautiful.
            </p>

            <Link href="/#collection" className="continue-button">
              Explore Collection ↗
            </Link>
          </section>
        ) : (
          <div className="cart-layout">
            <section className="cart-items-section">
              <div className="cart-section-heading">
                <h2>Shopping Bag</h2>

                <span>
                  {totalItems} {totalItems === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div className="cart-items">
                {cart.map((item, index) => {
                  const cartKey = getCartKey(item);
                  const quantity = Number(item.quantity) || 1;
                  const stock = Number(item.stock) || 0;

                  return (
                    <article
                      key={cartKey}
                      className="cart-item"
                      style={{
                        animationDelay: `${index * 100}ms`,
                      }}
                    >
                      <Link
                        href={
                          item.slug
                            ? `/products/${item.slug}`
                            : "/#collection"
                        }
                        className="cart-product-image"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name || "Shawl"}
                          />
                        ) : (
                          <div className="cart-image-fallback">
                            M
                          </div>
                        )}
                      </Link>

                      <div className="cart-product-details">
                        <span className="cart-category">
                          MAZHAR COLLECTION
                        </span>

                        <Link
                          href={
                            item.slug
                              ? `/products/${item.slug}`
                              : "/#collection"
                          }
                          className="cart-product-name"
                        >
                          {item.name || "Premium Shawl"}
                        </Link>

                        {item.color && (
                          <p className="cart-color">
                            Color: {item.color}
                          </p>
                        )}

                        <strong className="cart-item-price">
                          Rs. {Number(item.price).toLocaleString("en-PK")}
                        </strong>

                        <div className="cart-item-actions">
                          <div className="cart-quantity">
                            <button
                              type="button"
                              onClick={() => updateQuantity(cartKey, -1)}
                              disabled={quantity <= 1}
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>

                            <span>{quantity}</span>

                            <button
                              type="button"
                              onClick={() => updateQuantity(cartKey, 1)}
                              disabled={stock > 0 && quantity >= stock}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            className="remove-item"
                            onClick={() => removeItem(cartKey)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <strong className="cart-line-total">
                        Rs. {(
                          Number(item.price) * quantity
                        ).toLocaleString("en-PK")}
                      </strong>
                    </article>
                  );
                })}
              </div>

              <div className="cart-bottom-actions">
                <Link href="/#collection">
                  ← Continue Shopping
                </Link>

                <button type="button" onClick={clearCart}>
                  Clear Shopping Bag
                </button>
              </div>
            </section>

            <aside className="cart-summary">
              <div className="summary-eyebrow">
                YOUR ORDER
              </div>

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Items</span>
                <span>{totalItems}</span>
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>
                  Rs. {subtotal.toLocaleString("en-PK")}
                </strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Subtotal Due</span>
                <strong>
                  Rs. {subtotal.toLocaleString("en-PK")}
                </strong>
              </div>

              <p className="summary-note">
                Delivery charges will be confirmed during checkout.
              </p>

              <Link
                href="/checkout"
                className="checkout-button"
              >
                PROCEED TO CHECKOUT
                <span>↗</span>
              </Link>

              <div className="summary-security">
                ✦ Your shopping experience matters to us.
              </div>
            </aside>
          </div>
        )}
      </div>

      <style jsx>{`
        .cart-page {
          min-height: 75vh;
          padding: 65px 0 90px;
          overflow: hidden;
          background: var(--background);
          color: var(--foreground);
        }

        .cart-container {
          width: min(1200px, calc(100% - 48px));
          margin: auto;
        }

        .cart-heading {
          margin-bottom: 55px;
          text-align: center;
          animation: cartReveal 0.8s ease both;
        }

        .cart-eyebrow {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: #a7834d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 3px;
        }

        .cart-eyebrow span {
          width: 30px;
          height: 1px;
          background: #b28c4e;
        }

        .cart-heading h1 {
          margin-top: 18px;
          font-family: Georgia, serif;
          font-size: clamp(38px, 5vw, 58px);
        }

        .cart-heading h1 span {
          color: #b28c4e;
          font-style: italic;
        }

        .cart-heading p {
          margin-top: 12px;
          color: var(--muted);
          font-size: 13px;
        }

        .empty-cart {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 70px 20px;
          border: 1px solid var(--border);
          border-radius: 15px;
          background: var(--surface);
          text-align: center;
          animation: cartReveal 0.7s ease both;
        }

        .empty-cart-icon {
          display: grid;
          place-items: center;
          width: 85px;
          height: 85px;
          border-radius: 50%;
          background: #b28c4e18;
          color: #b28c4e;
          font-size: 43px;
        }

        .empty-cart h2 {
          margin-top: 23px;
          font-family: Georgia, serif;
          font-size: 28px;
        }

        .empty-cart p {
          max-width: 450px;
          margin-top: 12px;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
        }

        .continue-button {
          margin-top: 25px;
          padding: 14px 23px;
          border-radius: 7px;
          background: #172033;
          color: white;
          font-size: 12px;
          font-weight: 700;
          transition: 0.3s ease;
        }

        .continue-button:hover {
          background: #b28c4e;
          transform: translateY(-3px);
        }

        .cart-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 340px;
          align-items: start;
          gap: 35px;
        }

        .cart-items-section {
          min-width: 0;
        }

        .cart-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 18px;
          border-bottom: 1px solid var(--border);
        }

        .cart-section-heading h2 {
          font-family: Georgia, serif;
          font-size: 25px;
        }

        .cart-section-heading span {
          color: var(--muted);
          font-size: 11px;
        }

        .cart-item {
          position: relative;
          display: grid;
          grid-template-columns: 125px minmax(0, 1fr) auto;
          align-items: center;
          gap: 20px;
          padding: 23px 0;
          border-bottom: 1px solid var(--border);
          animation: cartReveal 0.6s ease both;
        }

        .cart-product-image {
          display: block;
          width: 125px;
          aspect-ratio: 1 / 1.15;
          overflow: hidden;
          border-radius: 9px;
          background: #e9e1d4;
        }

        .cart-product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .cart-item:hover .cart-product-image img {
          transform: scale(1.08);
        }

        .cart-image-fallback {
          display: grid;
          place-items: center;
          width: 100%;
          height: 100%;
          color: #b28c4e;
          font-family: Georgia, serif;
          font-size: 55px;
        }

        .cart-category {
          color: #a7834d;
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .cart-product-name {
          display: block;
          margin-top: 8px;
          font-family: Georgia, serif;
          font-size: 19px;
          font-weight: 600;
        }

        .cart-color {
          margin-top: 6px;
          color: var(--muted);
          font-size: 11px;
        }

        .cart-item-price {
          display: block;
          margin-top: 10px;
          color: #a7834d;
          font-size: 13px;
        }

        .cart-item-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 15px;
        }

        .cart-quantity {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 4px 8px;
          border: 1px solid var(--border);
          border-radius: 6px;
        }

        .cart-quantity button {
          width: 22px;
          height: 26px;
          border: none;
          background: transparent;
          color: var(--foreground);
          font-size: 18px;
          cursor: pointer;
        }

        .cart-quantity button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .cart-quantity span {
          font-size: 11px;
        }

        .remove-item {
          border: none;
          background: transparent;
          color: #b45b50;
          font-size: 10px;
          cursor: pointer;
        }

        .cart-line-total {
          align-self: start;
          color: var(--foreground);
          font-size: 13px;
          white-space: nowrap;
        }

        .cart-bottom-actions {
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 25px;
        }

        .cart-bottom-actions a,
        .cart-bottom-actions button {
          border: none;
          background: transparent;
          color: #a7834d;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .cart-summary {
          position: sticky;
          top: 25px;
          padding: 27px;
          border: 1px solid var(--border);
          border-radius: 13px;
          background: var(--surface);
          box-shadow: 0 15px 40px #1720330a;
          animation: cartReveal 0.8s 0.15s ease both;
        }

        .summary-eyebrow {
          color: #a7834d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .cart-summary h2 {
          margin-top: 10px;
          margin-bottom: 27px;
          font-family: Georgia, serif;
          font-size: 25px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-top: 19px;
          color: var(--muted);
          font-size: 11px;
        }

        .summary-row strong {
          color: var(--foreground);
          font-size: 12px;
        }

        .summary-row span:last-child {
          text-align: right;
        }

        .summary-divider {
          height: 1px;
          margin: 25px 0;
          background: var(--border);
        }

        .summary-total {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          font-weight: 700;
        }

        .summary-total strong {
          color: #a7834d;
          font-size: 16px;
        }

        .summary-note {
          margin-top: 13px;
          color: var(--muted);
          font-size: 10px;
          line-height: 1.7;
        }

        .checkout-button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          margin-top: 25px;
          padding: 17px;
          border-radius: 7px;
          background: #172033;
          color: white;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1px;
          transition: 0.3s ease;
        }

        .checkout-button:hover {
          background: #b28c4e;
          transform: translateY(-3px);
        }

        .checkout-button span {
          font-size: 18px;
        }

        .summary-security {
          margin-top: 19px;
          color: var(--muted);
          font-size: 9px;
          text-align: center;
        }

        @keyframes cartReveal {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 950px) {
          .cart-layout {
            grid-template-columns: minmax(0, 1fr) 290px;
            gap: 20px;
          }

          .cart-item {
            grid-template-columns: 100px minmax(0, 1fr);
          }

          .cart-product-image {
            width: 100px;
          }

          .cart-line-total {
            grid-column: 2;
          }
        }

        @media (max-width: 700px) {
          .cart-page {
            padding: 45px 0 60px;
          }

          .cart-container {
            width: calc(100% - 30px);
          }

          .cart-heading {
            margin-bottom: 35px;
          }

          .cart-layout {
            grid-template-columns: 1fr;
          }

          .cart-summary {
            position: static;
          }

          .cart-item {
            grid-template-columns: 90px minmax(0, 1fr);
            gap: 13px;
          }

          .cart-product-image {
            width: 90px;
          }

          .cart-product-name {
            font-size: 16px;
          }

          .cart-line-total {
            grid-column: 2;
            font-size: 12px;
          }

          .cart-bottom-actions {
            gap: 20px;
          }
        }

        @media (max-width: 380px) {
          .cart-item {
            grid-template-columns: 75px minmax(0, 1fr);
            gap: 10px;
          }

          .cart-product-image {
            width: 75px;
          }

          .cart-product-name {
            font-size: 14px;
          }

          .cart-summary {
            padding: 20px;
          }

          .cart-item-actions {
            gap: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cart-item,
          .cart-summary,
          .cart-heading,
          .empty-cart {
            animation: none;
          }

          .cart-product-image img,
          .checkout-button,
          .continue-button {
            transition: none;
          }
        }
      `}</style>
    </main>
  );
}
