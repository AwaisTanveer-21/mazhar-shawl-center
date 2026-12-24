"use client";

import { useState } from "react";
import Link from "next/link";

export default function ProductPurchasePanel({ product }) {
  const colors = Array.isArray(product.colors) ? product.colors : [];
  const stock = Math.max(0, Number(product.stock || 0));
  const price = Number(product.price || 0);
  const comparePrice = Number(product.compareAtPrice || 0);

  const [selectedColor, setSelectedColor] = useState(colors[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);

  const outOfStock = stock <= 0;

  function addToCart() {
    setMessage("");
    setAdded(false);

    if (outOfStock) {
      setMessage("This product is currently out of stock.");
      return;
    }

    if (quantity > stock) {
      setMessage(`Only ${stock} items are available.`);
      return;
    }

    try {
      const saved = JSON.parse(localStorage.getItem("mazhar-cart") || "[]");
      const cart = Array.isArray(saved) ? [...saved] : [];
      const cartKey = `${product._id}-${selectedColor}`;
      const existing = cart.find((item) => item.cartKey === cartKey);

      if (existing) {
        const nextQuantity = Number(existing.quantity || 0) + quantity;

        if (nextQuantity > stock) {
          setMessage(`Only ${stock} items are available.`);
          return;
        }

        existing.quantity = nextQuantity;
      } else {
        cart.push({
          cartKey,
          productId: product._id,
          name: product.name,
          slug: product.slug,
          image: product.images?.[0] || "",
          price,
          color: selectedColor,
          quantity,
          stock,
        });
      }

      localStorage.setItem("mazhar-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("mazhar-cart-updated"));

      setAdded(true);
      setMessage("Successfully added to your shopping bag.");
    } catch {
      setMessage("Unable to update your shopping bag. Please try again.");
    }
  }

  return (
    <div className="purchase-panel">
      <div className="purchase-category">
        {product.category || "SHAWL COLLECTION"}
      </div>

      <h1>{product.name}</h1>

      <p className="purchase-description">{product.description}</p>

      <div className="purchase-price">
        <strong>Rs. {price.toLocaleString("en-PK")}</strong>

        {comparePrice > price && (
          <>
            <del>Rs. {comparePrice.toLocaleString("en-PK")}</del>
            <span className="purchase-discount">
              {Math.round(((comparePrice - price) / comparePrice) * 100)}% OFF
            </span>
          </>
        )}
      </div>

      <div className="purchase-divider"/>

      {colors.length > 0 && (
        <div className="purchase-option">
          <label>Choose Color</label>
          <div className="color-options">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={selectedColor === color}
                className={selectedColor === color ? "color-active" : ""}
                onClick={() => {
                  setSelectedColor(color);
                  setMessage("");
                  setAdded(false);
                }}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="purchase-option">
        <label>Quantity</label>

        <div className="quantity-control">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          >
            −
          </button>

          <span>{quantity}</span>

          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= stock || outOfStock}
            onClick={() => setQuantity((value) => Math.min(stock, value + 1))}
          >
            +
          </button>
        </div>

        <small className="stock-text">
          {outOfStock ? "Currently unavailable" : `${stock} available`}
        </small>
      </div>

      <button
        type="button"
        className="add-cart-button"
        onClick={addToCart}
        disabled={outOfStock}
      >
        {outOfStock ? "OUT OF STOCK" : "ADD TO SHOPPING BAG"}
        <span>↗</span>
      </button>

      {message && (
        <p className={`purchase-message ${added ? "success" : ""}`} role="status">
          {message}
        </p>
      )}

      {added && (
        <Link href="/cart" className="view-cart-link">
          View Shopping Bag →
        </Link>
      )}

      <div className="purchase-trust">
        <div><span>✦</span> Carefully Selected</div>
        <div><span>✦</span> Elegant Collection</div>
        <div><span>✦</span> Customer Satisfaction</div>
      </div>

      <style jsx>{`
        .purchase-panel {width:100%;min-width:0;color:var(--foreground)}
        .purchase-category {color:#a7834d;font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase}
        .purchase-panel h1 {margin-top:17px;font-family:Georgia,serif;font-size:clamp(32px,4vw,48px);line-height:1.2}
        .purchase-description {margin-top:20px;color:var(--muted);font-size:14px;line-height:1.9;white-space:pre-line}
        .purchase-price {display:flex;align-items:center;flex-wrap:wrap;gap:13px;margin-top:26px}
        .purchase-price strong {color:#a7834d;font-size:23px}
        .purchase-price del {color:var(--muted);font-size:13px}
        .purchase-discount {padding:6px 9px;border-radius:5px;background:#b28c4e1c;color:#98713a;font-size:10px;font-weight:700}
        .purchase-divider {height:1px;margin:27px 0;background:var(--border)}
        .purchase-option {margin-top:24px}
        .purchase-option label {display:block;margin-bottom:12px;font-size:12px;font-weight:700}
        .color-options {display:flex;flex-wrap:wrap;gap:9px}
        .color-options button {padding:10px 14px;border:1px solid var(--border);border-radius:7px;background:var(--surface);color:var(--foreground);font-size:11px;cursor:pointer;transition:.25s ease}
        .color-options button:hover {transform:translateY(-2px);border-color:#b28c4e}
        .color-options button.color-active {border-color:#b28c4e;background:#b28c4e;color:white;box-shadow:0 5px 15px #b28c4e40}
        .quantity-control {display:inline-flex;align-items:center;gap:22px;padding:5px 10px;border:1px solid var(--border);border-radius:7px}
        .quantity-control button {width:27px;height:30px;border:0;background:transparent;color:var(--foreground);font-size:20px;cursor:pointer}
        .quantity-control button:disabled {opacity:.3;cursor:not-allowed}
        .quantity-control span {min-width:20px;text-align:center;font-size:13px}
        .stock-text {display:block;margin-top:9px;color:var(--muted);font-size:10px}
        .add-cart-button {display:flex;align-items:center;justify-content:space-between;width:100%;min-height:56px;margin-top:32px;padding:0 20px;border:0;border-radius:8px;background:#172033;color:white;font-size:11px;font-weight:700;letter-spacing:1.5px;cursor:pointer;transition:.3s ease}
        .add-cart-button:hover:not(:disabled) {background:#b28c4e;transform:translateY(-3px);box-shadow:0 12px 25px #17203325}
        .add-cart-button:active:not(:disabled) {transform:scale(.98)}
        .add-cart-button:disabled {opacity:.5;cursor:not-allowed}
        .add-cart-button span {font-size:19px}
        .purchase-message {margin-top:13px;color:#b45309;font-size:12px;line-height:1.6}
        .purchase-message.success {color:#16834a}
        .view-cart-link {display:inline-block;margin-top:12px;color:#a7834d;font-size:12px;font-weight:700}
        .purchase-trust {display:flex;flex-direction:column;gap:12px;margin-top:30px;padding-top:22px;border-top:1px solid var(--border)}
        .purchase-trust div {display:flex;align-items:center;gap:10px;color:var(--muted);font-size:11px}
        .purchase-trust span {color:#b28c4e}
        @media(max-width:600px) {
          .purchase-panel h1 {font-size:34px}
          .purchase-description {font-size:13px}
          .purchase-price strong {font-size:21px}
        }
        @media(prefers-reduced-motion:reduce) {
          .color-options button,.add-cart-button {transition:none}
        }
      `}</style>
    </div>
  );
}