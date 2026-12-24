"use client";

import { useRef, useState } from "react";

export default function ProductGallery({
  images = [],
  productName = "Shawl",
}) {
  const validImages = images.filter(
    (image) => typeof image === "string" && image.trim()
  );

  const [activeImage, setActiveImage] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [imageError, setImageError] = useState(false);
  const cardRef = useRef(null);

  const selectedImage = validImages[activeImage];

  function handleMove(event) {
    if (!cardRef.current || !selectedImage || zoom) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    cardRef.current.style.transform =
      `perspective(1200px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg)`;
  }

  function resetMove() {
    if (cardRef.current) cardRef.current.style.transform = "";
  }

  function changeImage(index) {
    setActiveImage(index);
    setZoom(false);
    setImageError(false);
    resetMove();
  }

  return (
    <div className="product-gallery">
      <div
        ref={cardRef}
        className="gallery-main"
        onMouseMove={handleMove}
        onMouseLeave={resetMove}
      >
        {selectedImage && !imageError ? (
          <img
            src={selectedImage}
            alt={productName}
            className={`gallery-main-image ${zoom ? "zoomed" : ""}`}
            onError={() => setImageError(true)}
            onClick={() => setZoom((value) => !value)}
          />
        ) : (
          <div className="gallery-placeholder">
            <span>M</span>
            <p>MAZHAR SHAWL CENTER</p>
          </div>
        )}

        <span className="gallery-image-count">
          {validImages.length
            ? `${activeImage + 1} / ${validImages.length}`
            : "PRODUCT"}
        </span>

        {selectedImage && !imageError && (
          <button
            type="button"
            className="gallery-zoom-button"
            onClick={() => setZoom((value) => !value)}
            aria-label="Toggle image zoom"
          >
            {zoom ? "−" : "+"}
          </button>
        )}

        <div className="gallery-brand-mark">M</div>
      </div>

      {validImages.length > 1 && (
        <div className="gallery-thumbnails">
          {validImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              className={`gallery-thumbnail ${activeImage === index ? "active" : ""}`}
              onClick={() => changeImage(index)}
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeImage === index}
            >
              <img src={image} alt={`${productName} ${index + 1}`} />
            </button>
          ))}
        </div>
      )}

      <style jsx>{`
        .product-gallery {width:100%;min-width:0;perspective:1200px}
        .gallery-main {
          position:relative;
          width:100%;
          aspect-ratio:4/4.5;
          overflow:hidden;
          border-radius:16px;
          background:#e9e1d4;
          box-shadow:0 25px 55px #17203318;
          transition:transform .2s ease-out,box-shadow .3s ease;
          transform-style:preserve-3d;
        }
        .gallery-main:hover {box-shadow:0 30px 65px #17203325}
        .gallery-main-image {
          display:block;
          width:100%;
          height:100%;
          object-fit:cover;
          cursor:zoom-in;
          transition:transform .5s cubic-bezier(.2,.7,.2,1);
        }
        .gallery-main-image.zoomed {transform:scale(1.7);cursor:zoom-out}
        .gallery-placeholder {
          display:flex;
          height:100%;
          align-items:center;
          justify-content:center;
          flex-direction:column;
          color:#172033;
          background:linear-gradient(145deg,#e9e1d4,#c9b28e);
        }
        .gallery-placeholder span {font-family:Georgia,serif;font-size:100px;font-weight:bold}
        .gallery-placeholder p {font-size:9px;letter-spacing:3px}
        .gallery-image-count {
          position:absolute;
          top:16px;
          left:16px;
          padding:9px 13px;
          border-radius:30px;
          background:#fff;
          color:#172033;
          font-size:10px;
          font-weight:700;
        }
        .gallery-zoom-button {
          position:absolute;
          top:16px;
          right:16px;
          display:grid;
          place-items:center;
          width:38px;
          height:38px;
          border:0;
          border-radius:50%;
          background:white;
          color:#172033;
          font-size:23px;
          cursor:pointer;
          transition:.25s ease;
        }
        .gallery-zoom-button:hover {
          background:#b28c4e;
          color:white;
          transform:scale(1.1) rotate(8deg);
        }
        .gallery-brand-mark {
          position:absolute;
          right:16px;
          bottom:16px;
          display:grid;
          place-items:center;
          width:48px;
          height:48px;
          border-radius:50%;
          background:#172033;
          color:#d6b77d;
          font-family:Georgia,serif;
          font-size:26px;
          font-weight:bold;
          box-shadow:0 8px 20px #0003;
          transform:translateZ(25px);
        }
        .gallery-thumbnails {
          display:flex;
          gap:12px;
          margin-top:16px;
          overflow-x:auto;
          padding:3px 2px 8px;
          scrollbar-width:thin;
        }
        .gallery-thumbnail {
          flex:0 0 85px;
          height:95px;
          padding:3px;
          overflow:hidden;
          border:1px solid var(--border);
          border-radius:9px;
          background:var(--surface);
          cursor:pointer;
          transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease;
        }
        .gallery-thumbnail:hover {
          transform:translateY(-4px);
          box-shadow:0 8px 18px #17203320;
        }
        .gallery-thumbnail.active {
          border:2px solid #b28c4e;
          transform:translateY(-3px);
        }
        .gallery-thumbnail img {
          display:block;
          width:100%;
          height:100%;
          border-radius:6px;
          object-fit:cover;
        }
        @media(max-width:600px) {
          .gallery-main {aspect-ratio:4/4.2}
          .gallery-thumbnail {flex-basis:70px;height:78px}
        }
        @media(prefers-reduced-motion:reduce) {
          .gallery-main,.gallery-main-image,.gallery-thumbnail {transition:none}
        }
      `}</style>
    </div>
  );
}