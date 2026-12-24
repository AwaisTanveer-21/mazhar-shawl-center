"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getProducts } from "../../lib/api";

function ProductCard({ product, index }) {
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function handleMouseMove(event) {
    if (!cardRef.current || window.matchMedia("(pointer: coarse)").matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    cardRef.current.style.transform =
      `perspective(1000px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-5px)`;
  }

  function resetTilt() {
    if (cardRef.current) cardRef.current.style.transform = "";
  }

  const image = product.images?.[0];
  const price = Number(product.price || 0);
  const oldPrice = Number(product.compareAtPrice || 0);

  return (
    <article
      ref={cardRef}
      className={`product-3d-card ${visible ? "product-visible" : ""}`}
      style={{ "--card-delay": `${index * 90}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
    >
      <Link
        href={product.slug ? `/products/${product.slug}` : "/products"}
        className="product-card-link"
      >
        <div className="product-image-wrapper">
          {image && !imageError ? (
            <img
              src={image}
              alt={product.name || "Mazhar shawl"}
              loading="lazy"
              onError={() => setImageError(true)}
              className="product-image"
            />
          ) : (
            <div className="product-image-fallback">
              <span>M</span>
              <small>MAZHAR SHAWL CENTER</small>
            </div>
          )}

          {product.isFeatured && (
            <span className="product-featured-badge">✦ FEATURED</span>
          )}

          {Number(product.stock) <= 0 && (
            <span className="product-stock-badge">Out of Stock</span>
          )}

          <div className="product-image-overlay"/>
          <span className="product-view-label">VIEW PRODUCT ↗</span>
        </div>

        <div className="product-card-content">
          <div className="product-card-category">
            {product.category || "Shawl"}
          </div>

          <h3>{product.name}</h3>

          <div className="product-price-row">
            <span className="product-price">
              Rs. {price.toLocaleString("en-PK")}
            </span>

            {oldPrice > price && (
              <span className="product-old-price">
                Rs. {oldPrice.toLocaleString("en-PK")}
              </span>
            )}
          </div>

          <div className="product-card-bottom">
            <span>Discover elegance</span>
            <span className="product-arrow">↗</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const result = await getProducts({ featured: true, limit: 8 });

        if (!active) return;

        const items = Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.products)
            ? result.products
            : [];

        setProducts(items);
      } catch (err) {
        if (active) setError(err.message || "Unable to load products.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => { active = false; };
  }, []);

  return (
    <section id="featured" className="featured-section">
      <div className="featured-background-decoration"/>

      <div className="container-main featured-container">
        <div className="featured-heading">
          <div className="featured-eyebrow">
            <span/> DISCOVER OUR COLLECTION <span/>
          </div>

          <h2>
            Pieces of <span>Timeless Beauty.</span>
          </h2>

          <p>
            Explore our curated selection of beautiful shawls,
            thoughtfully chosen for elegance and comfort.
          </p>
        </div>

        {loading && (
          <div className="collection-message">
            <div className="loading-ring"/>
            <p>Preparing our collection...</p>
          </div>
        )}

        {!loading && error && (
          <div className="collection-message">
            <h3>Collection unavailable</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="collection-message">
            <h3>Our collection is being prepared.</h3>
            <p>Featured products will appear here when added from the admin dashboard.</p>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="products-3d-grid">
            {products.map((product, index) => (
              <ProductCard
                key={product._id || product.slug}
                product={product}
                index={index}
              />
            ))}
          </div>
        )}

        <div className="featured-shop-link">
          <Link href="/products" className="gold-button">
            Explore All Products →
          </Link>
        </div>

        <div className="featured-bottom">
          <span>MAZHAR SHAWL CENTER</span>
          <span>QUALITY • COMFORT • ELEGANCE</span>
        </div>
      </div>

      <style jsx>{`
        .featured-section {
          position:relative;
          overflow:hidden;
          padding:100px 0 65px;
          background:var(--background);
          color:var(--foreground);
          isolation:isolate;
        }
        .featured-background-decoration {
          position:absolute;
          z-index:-1;
          top:100px;
          right:-180px;
          width:450px;
          height:450px;
          border-radius:50%;
          background:#c6a46a18;
          filter:blur(90px);
        }
        .featured-heading {
          max-width:750px;
          margin:0 auto 50px;
          text-align:center;
        }
        .featured-eyebrow {
          display:flex;
          justify-content:center;
          align-items:center;
          gap:12px;
          color:#a7834d;
          font-size:9px;
          font-weight:700;
          letter-spacing:3px;
        }
        .featured-eyebrow span {
          width:30px;
          height:1px;
          background:#b28c4e;
        }
        .featured-heading h2 {
          margin-top:20px;
          font-family:Georgia,serif;
          font-size:clamp(35px,5vw,60px);
          line-height:1.15;
        }
        .featured-heading h2 span {
          color:#b28c4e;
          font-style:italic;
        }
        .featured-heading p {
          max-width:580px;
          margin:18px auto 0;
          color:var(--muted);
          font-size:14px;
          line-height:1.9;
        }
        .products-3d-grid {
          display:grid;
          grid-template-columns:repeat(4,minmax(0,1fr));
          gap:23px;
          perspective:1400px;
        }
        .product-3d-card {
          min-width:0;
          overflow:hidden;
          border:1px solid var(--border);
          border-radius:15px;
          background:var(--surface);
          opacity:0;
          transform:translateY(35px) scale(.97);
          transition:opacity .65s ease,transform .25s ease,box-shadow .3s ease;
          transition-delay:var(--card-delay);
          transform-style:preserve-3d;
          box-shadow:0 10px 30px #1720330c;
        }
        .product-3d-card.product-visible {
          opacity:1;
          transform:translateY(0) scale(1);
        }
        .product-3d-card:hover {
          z-index:2;
          box-shadow:0 25px 50px #17203325;
        }
        .product-card-link {
          display:block;
          color:inherit;
          text-decoration:none;
        }
        .product-image-wrapper {
          position:relative;
          overflow:hidden;
          aspect-ratio:4/4.8;
          background:#e9e1d4;
        }
        .product-image {
          display:block;
          width:100%;
          height:100%;
          object-fit:cover;
          transition:transform .7s ease;
        }
        .product-3d-card:hover .product-image {
          transform:scale(1.09);
        }
        .product-image-fallback {
          display:flex;
          height:100%;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          color:#172033;
          background:linear-gradient(145deg,#e8ddca,#c9b28e);
        }
        .product-image-fallback span {
          font-family:Georgia,serif;
          font-size:75px;
          font-weight:bold;
        }
        .product-image-fallback small {
          font-size:8px;
          letter-spacing:2px;
        }
        .product-featured-badge,.product-stock-badge {
          position:absolute;
          z-index:2;
          top:12px;
          padding:8px 10px;
          border-radius:20px;
          font-size:8px;
          font-weight:700;
        }
        .product-featured-badge {
          left:12px;
          background:#172033;
          color:#d6b77d;
        }
        .product-stock-badge {
          right:12px;
          background:#fff;
          color:#172033;
        }
        .product-image-overlay {
          position:absolute;
          inset:50% 0 0;
          background:linear-gradient(transparent,#17203365);
          opacity:0;
          transition:opacity .3s ease;
        }
        .product-3d-card:hover .product-image-overlay {opacity:1}
        .product-view-label {
          position:absolute;
          right:12px;
          bottom:12px;
          color:white;
          font-size:9px;
          font-weight:700;
          letter-spacing:1px;
          opacity:0;
          transform:translateY(8px);
          transition:.3s ease;
        }
        .product-3d-card:hover .product-view-label {
          opacity:1;
          transform:translateY(0);
        }
        .product-card-content {padding:17px}
        .product-card-category {
          color:#a7834d;
          font-size:9px;
          font-weight:700;
          letter-spacing:2px;
          text-transform:uppercase;
        }
        .product-card-content h3 {
          min-height:48px;
          margin-top:9px;
          font-family:Georgia,serif;
          font-size:19px;
          line-height:1.4;
        }
        .product-price-row {
          display:flex;
          flex-wrap:wrap;
          align-items:center;
          gap:10px;
          margin-top:12px;
        }
        .product-price {color:#a7834d;font-size:14px;font-weight:700}
        .product-old-price {
          color:var(--muted);
          font-size:11px;
          text-decoration:line-through;
        }
        .product-card-bottom {
          display:flex;
          align-items:center;
          justify-content:space-between;
          margin-top:17px;
          padding-top:13px;
          border-top:1px solid var(--border);
          color:var(--muted);
          font-size:10px;
        }
        .product-arrow {
          color:#b28c4e;
          font-size:20px;
          transition:transform .3s ease;
        }
        .product-3d-card:hover .product-arrow {transform:translate(4px,-4px)}
        .collection-message {
          padding:55px 20px;
          text-align:center;
          border:1px solid var(--border);
          border-radius:14px;
          background:var(--surface);
        }
        .collection-message h3 {font-family:Georgia,serif;font-size:24px}
        .collection-message p {margin-top:10px;color:var(--muted);font-size:13px}
        .collection-message button {
          margin-top:15px;
          padding:10px 20px;
          border-radius:6px;
          background:#172033;
          color:white;
        }
        .loading-ring {
          width:35px;
          height:35px;
          margin:0 auto 18px;
          border:3px solid var(--border);
          border-top-color:#b28c4e;
          border-radius:50%;
          animation:spin .8s linear infinite;
        }
        .featured-shop-link {margin-top:35px;text-align:center}
        .featured-bottom {
          display:flex;
          justify-content:space-between;
          flex-wrap:wrap;
          gap:12px;
          margin-top:50px;
          padding-top:20px;
          border-top:1px solid var(--border);
          color:var(--muted);
          font-size:9px;
          letter-spacing:2px;
        }
        @keyframes spin {to{transform:rotate(360deg)}}
        @media(max-width:1050px) {
          .products-3d-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
        }
        @media(max-width:600px) {
          .featured-section {padding:65px 0 40px}
          .featured-heading {margin-bottom:35px}
          .products-3d-grid {grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
          .product-image-wrapper {aspect-ratio:4/4.8}
          .product-card-content {padding:12px}
          .product-card-content h3 {min-height:42px;font-size:15px}
          .product-card-category {font-size:8px;letter-spacing:1px}
          .product-price {font-size:12px}
          .product-card-bottom {font-size:9px}
          .featured-bottom {font-size:8px;letter-spacing:1px}
        }
        @media(prefers-reduced-motion:reduce) {
          .product-3d-card,.product-image,.product-arrow {transition:none;animation:none}
        }
      `}</style>
    </section>
  );
}