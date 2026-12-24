
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { getProductBySlug } from "../../../lib/api";
import ProductGallery from "../../components/ProductGallery";
import ProductPurchasePanel from "../../components/ProductPurchasePanel";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const slug = params?.slug;

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!slug) return;

    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        const result = await getProductBySlug(slug);

        if (!active) return;

        if (!result?.data) {
          throw new Error("Product not found.");
        }

        setProduct(result.data);
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load product details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [slug]);

  // LOADING STATE

  if (loading) {
    return (
      <main className="product-state">
        <div className="product-loader" />
        <p>Preparing your product experience...</p>

        <style jsx>{`
          .product-state {
            min-height: 70vh;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 15px;
            background: var(--background);
            color: var(--muted);
            font-size: 13px;
          }

          .product-loader {
            width: 42px;
            height: 42px;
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

  // ERROR STATE

  if (error || !product) {
    return (
      <main className="product-state">
        <div className="error-mark">M</div>

        <h1>Product Not Found</h1>

        <p>
          {error || "This product is currently unavailable."}
        </p>

        <Link href="/#collection" className="back-button">
          Return to Collection ↗
        </Link>

        <style jsx>{`
          .product-state {
            min-height: 70vh;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            gap: 15px;
            padding: 25px;
            text-align: center;
            background: var(--background);
            color: var(--foreground);
          }

          .error-mark {
            display: grid;
            place-items: center;
            width: 65px;
            height: 65px;
            border-radius: 50%;
            background: #172033;
            color: #d6b77d;
            font-family: Georgia, serif;
            font-size: 35px;
          }

          .product-state h1 {
            font-family: Georgia, serif;
            font-size: 35px;
          }

          .product-state p {
            max-width: 450px;
            color: var(--muted);
            font-size: 13px;
          }

          .back-button {
            margin-top: 12px;
            padding: 13px 22px;
            border-radius: 7px;
            background: #172033;
            color: white;
            font-size: 12px;
            font-weight: 700;
          }
        `}</style>
      </main>
    );
  }

  // PRODUCT DETAILS

  return (
    <main className="product-details-page">

      <div className="product-container">

        {/* BREADCRUMB */}

        <div className="product-breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/#collection">Collection</Link>
          <span>/</span>
          <strong>{product.name}</strong>
        </div>

        {/* MAIN PRODUCT SECTION */}

        <div className="product-details-grid">

          <div className="product-gallery-column">
            <ProductGallery
              images={product.images || []}
              productName={product.name}
            />
          </div>

          <div className="product-information-column">
            <ProductPurchasePanel product={product} />
          </div>

        </div>

        {/* PRODUCT STORY */}

        <section className="product-story">

          <div className="story-heading">
            <span>THE MAZHAR EXPERIENCE</span>

            <h2>
              Elegance in
              <br />
              Every Detail.
            </h2>
          </div>

          <p>
            At Mazhar Shawl Center, we celebrate beautiful shawls
            and timeless style. Explore a collection thoughtfully
            selected to bring comfort, character and elegance
            to your wardrobe. Find a design that complements
            your personality and makes every moment special.
          </p>

        </section>

        {/* BACK TO COLLECTION */}

        <div className="product-bottom-link">
          <Link href="/#collection">
            ← Continue Exploring Collection
          </Link>
        </div>

      </div>

      <style jsx>{`

        .product-details-page {
          min-height: 75vh;
          padding: 35px 0 90px;
          background: var(--background);
          color: var(--foreground);
        }

        .product-container {
          width: min(1200px, calc(100% - 48px));
          margin: 0 auto;
        }

        /* BREADCRUMB */

        .product-breadcrumb {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          margin-bottom: 35px;
          color: var(--muted);
          font-size: 11px;
        }

        .product-breadcrumb a:hover {
          color: #b28c4e;
        }

        .product-breadcrumb strong {
          max-width: 220px;
          overflow: hidden;
          color: var(--foreground);
          font-weight: 600;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* PRODUCT GRID */

        .product-details-grid {
          display: grid;
          grid-template-columns:
            minmax(0, 1.05fr)
            minmax(0, 0.95fr);
          align-items: start;
          gap: clamp(35px, 6vw, 85px);
        }

        .product-gallery-column,
        .product-information-column {
          min-width: 0;
          animation: pageReveal 0.7s ease both;
        }

        .product-information-column {
          padding-top: 20px;
          animation-delay: 0.12s;
        }

        /* STORY */

        .product-story {
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          align-items: center;
          gap: 50px;
          margin-top: 95px;
          padding: 45px;
          border: 1px solid var(--border);
          border-radius: 14px;
          background: var(--surface);
        }

        .story-heading span {
          color: #a7834d;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .story-heading h2 {
          margin-top: 12px;
          font-family: Georgia, serif;
          font-size: clamp(26px, 3vw, 38px);
          line-height: 1.25;
        }

        .product-story > p {
          color: var(--muted);
          font-size: 13px;
          line-height: 2;
        }

        .product-bottom-link {
          display: flex;
          justify-content: center;
          margin-top: 45px;
        }

        .product-bottom-link a {
          color: #a7834d;
          font-size: 12px;
          font-weight: 700;
        }

        /* ANIMATION */

        @keyframes pageReveal {
          from {
            opacity: 0;
            transform: translateY(22px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* TABLET */

        @media (max-width: 850px) {
          .product-details-grid {
            grid-template-columns: 1fr;
            gap: 40px;
          }

          .product-gallery-column {
            width: 100%;
            max-width: 650px;
            margin: 0 auto;
          }

          .product-information-column {
            padding-top: 0;
          }

          .product-story {
            grid-template-columns: 1fr;
            gap: 20px;
            margin-top: 65px;
            padding: 30px;
          }
        }

        /* MOBILE */

        @media (max-width: 600px) {
          .product-details-page {
            padding: 22px 0 55px;
          }

          .product-container {
            width: calc(100% - 30px);
          }

          .product-breadcrumb {
            margin-bottom: 22px;
            gap: 7px;
            font-size: 10px;
          }

          .product-details-grid {
            gap: 30px;
          }

          .product-story {
            margin-top: 50px;
            padding: 23px;
          }

          .product-story > p {
            font-size: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .product-gallery-column,
          .product-information-column {
            animation: none;
          }
        }

      `}</style>

    </main>
  );
}
