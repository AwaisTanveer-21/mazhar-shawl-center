
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const heroSlides = [
  {
    eyebrow: "THE ART OF TRADITION",
    title: "Elegance Woven Into Every Shawl.",
    description:
      "Discover timeless designs, beautiful textures and premium shawls selected for every occasion.",
    image: "/images/shawls/shwal%20(1).jpg",
    tag: "Premium Collection",
  },
  {
    eyebrow: "TIMELESS CRAFTSMANSHIP",
    title: "A Touch of Luxury. A Story of Tradition.",
    description:
      "Explore beautiful shawls that bring traditional style and contemporary elegance together.",
    image: "/images/shawls/shwal%20(2).jpg",
    tag: "Traditional Designs",
  },
  {
    eyebrow: "MAZHAR WINTER COLLECTION",
    title: "Wrap Yourself in Timeless Comfort.",
    description:
      "Find your favourite styles from our carefully selected shawl collection.",
    image: "/images/shawls/shwal%20(3).jpg",
    tag: "Winter Collection",
  },
  {
    eyebrow: "MADE FOR EVERY OCCASION",
    title: "Make Every Moment More Elegant.",
    description:
      "Discover distinctive colours, detailed patterns and styles that stand out.",
    image: "/images/shawls/shwal%20(4).jpg",
    tag: "Signature Styles",
  },
];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [isPaused, setIsPaused] = useState(false);

  const currentSlide = heroSlides[activeSlide];

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleMouseMove = (event) => {
    if (window.innerWidth < 768) return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setPointer({
      x: (x - 0.5) * 2,
      y: (y - 0.5) * 2,
    });
  };

  const resetPointer = () => setPointer({ x: 0, y: 0 });

  const changeSlide = (direction) => {
    setActiveSlide(
      (current) =>
        (current + direction + heroSlides.length) % heroSlides.length
    );
  };

  return (
    <section
      className="relative overflow-hidden bg-[#111827] text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        resetPointer();
      }}
      onMouseMove={handleMouseMove}
      aria-label="Mazhar Shawl Center featured collection"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#b38a45]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-[#d6b77d]/10 blur-[110px]" />

      <div className="relative mx-auto grid min-h-[610px] max-w-[1500px] grid-cols-1 items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[660px] lg:grid-cols-[0.95fr_1.05fr] lg:gap-5 lg:px-12 lg:py-20">
        {/* Text content */}
        <div className="relative z-20 order-2 max-w-2xl lg:order-1">
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#d6b77d]/30 bg-white/[0.05] px-4 py-2 backdrop-blur-md">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#d6b77d]" />
            <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#e8ce9d] sm:text-[10px]">
              {currentSlide.eyebrow}
            </span>
          </div>

          <div key={activeSlide} className="hero-text-animation">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#d6b77d]">
              MAZHAR SHAWL CENTER
            </p>

            <h1 className="max-w-2xl font-serif text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl md:text-6xl xl:text-[72px]">
              {currentSlide.title}
            </h1>

            <p className="mt-6 max-w-lg text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              {currentSlide.description}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-[#d6b77d] px-7 py-3 text-xs font-extrabold text-[#172033] shadow-[0_10px_35px_rgba(214,183,125,0.18)] transition duration-300 hover:-translate-y-1 hover:bg-[#ead19f]"
            >
              Shop Shawls
              <span className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>

            <Link
              href="/products?featured=true"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg border border-white/30 px-7 py-3 text-xs font-bold text-white transition duration-300 hover:border-[#d6b77d] hover:bg-white/10"
            >
              Explore Collection
              <span>↗</span>
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-12 grid max-w-lg grid-cols-3 gap-3 border-t border-white/15 pt-7">
            <div>
              <span className="block text-lg text-[#d6b77d]">✦</span>
              <p className="mt-2 text-[10px] font-bold sm:text-xs">
                Premium Designs
              </p>
              <p className="mt-1 text-[9px] text-white/45 sm:text-[10px]">
                Selected Styles
              </p>
            </div>

            <div>
              <span className="block text-lg text-[#d6b77d]">◇</span>
              <p className="mt-2 text-[10px] font-bold sm:text-xs">
                Easy Ordering
              </p>
              <p className="mt-1 text-[9px] text-white/45 sm:text-[10px]">
                Simple Checkout
              </p>
            </div>

            <div>
              <span className="block text-lg text-[#d6b77d]">♧</span>
              <p className="mt-2 text-[10px] font-bold sm:text-xs">
                Nationwide
              </p>
              <p className="mt-1 text-[9px] text-white/45 sm:text-[10px]">
                Pakistan Delivery
              </p>
            </div>
          </div>
        </div>

        {/* 3D Image composition */}
        <div className="relative order-1 mx-auto flex w-full max-w-[650px] items-center justify-center lg:order-2">
          <div className="hero-3d-scene relative aspect-[4/3] w-full max-w-[620px]">
            {/* Outer glow */}
            <div className="absolute inset-[8%] rounded-[35%] bg-[#d6b77d]/15 blur-[65px]" />

            {/* Decorative orbit */}
            <div className="hero-orbit absolute inset-[4%] rounded-full border border-[#d6b77d]/20" />

            {/* Back floating image */}
            <div
              className="absolute left-[2%] top-[8%] h-[55%] w-[43%] overflow-hidden rounded-2xl border border-white/15 shadow-2xl"
              style={{
                transform: `translate3d(${-pointer.x * 9}px, ${pointer.y * 8}px, 20px) rotateY(${pointer.x * 5}deg) rotateZ(-9deg)`,
                transition: "transform 0.25s ease-out",
              }}
            >
              <img
                src="/images/shawls/shwal%20(5).jpg"
                alt="Luxury shawl detail"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Main featured image */}
            <div
              className="absolute right-[5%] top-[3%] h-[83%] w-[70%] overflow-hidden rounded-[24px] border border-[#d6b77d]/50 bg-[#273449] shadow-[0_35px_90px_rgba(0,0,0,0.55)]"
              style={{
                transform: `perspective(1200px) rotateY(${-pointer.x * 8}deg) rotateX(${pointer.y * 6}deg) translate3d(${pointer.x * 8}px, ${pointer.y * 8}px, 40px)`,
                transition: "transform 0.2s ease-out",
              }}
            >
              {heroSlides.map((slide, index) => (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.tag}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-1000 ${
                    index === activeSlide
                      ? "scale-100 opacity-100"
                      : "scale-110 opacity-0"
                  }`}
                />
              ))}

              <div className="absolute inset-0 bg-gradient-to-t from-[#101827]/75 via-transparent to-black/5" />

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 sm:bottom-7 sm:left-7 sm:right-7">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#e7ca92]">
                    FEATURED COLLECTION
                  </p>
                  <p className="mt-2 font-serif text-xl font-bold sm:text-2xl">
                    {currentSlide.tag}
                  </p>
                </div>

                <span className="rounded-full border border-white/30 bg-white/10 px-3 py-2 text-[9px] font-bold backdrop-blur-md">
                  0{activeSlide + 1} / 0{heroSlides.length}
                </span>
              </div>
            </div>

            {/* Floating detail card */}
            <div
              className="absolute bottom-[2%] left-[4%] z-10 w-[47%] rounded-xl border border-white/20 bg-[#1d293b]/90 p-3 shadow-2xl backdrop-blur-xl sm:p-4"
              style={{
                transform: `translate3d(${pointer.x * -8}px, ${pointer.y * -8}px, 80px) rotateY(${pointer.x * 3}deg)`,
                transition: "transform 0.25s ease-out",
              }}
            >
              <div className="flex items-center gap-3">
                <img
                  src="/images/shawls/shwal%20(6).jpg"
                  alt="Shawl craftsmanship"
                  className="h-12 w-12 rounded-lg object-cover sm:h-16 sm:w-16"
                />

                <div className="min-w-0">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-[#d6b77d] sm:text-[9px]">
                    MAZHAR EDITION
                  </p>
                  <p className="mt-1 text-[10px] font-bold sm:text-xs">
                    Traditional Elegance
                  </p>
                  <p className="mt-1 text-[9px] text-white/50">
                    Timeless Collection
                  </p>
                </div>
              </div>
            </div>

            {/* Floating gold ornament */}
            <div className="absolute right-[1%] top-[1%] z-10 grid h-14 w-14 place-items-center rounded-full border border-[#d6b77d]/40 bg-[#172033]/80 font-serif text-2xl text-[#d6b77d] shadow-xl backdrop-blur-md sm:h-20 sm:w-20 sm:text-3xl">
              M
            </div>
          </div>
        </div>

        {/* Slider controls */}
        <div className="relative z-20 order-3 mt-2 flex items-center justify-between gap-4 lg:absolute lg:bottom-8 lg:right-12 lg:mt-0 lg:w-[48%]">
          <div className="flex items-center gap-2">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-pressed={activeSlide === index}
                onClick={() => setActiveSlide(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  activeSlide === index
                    ? "w-10 bg-[#d6b77d]"
                    : "w-5 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => changeSlide(-1)}
              aria-label="Previous slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:border-[#d6b77d] hover:bg-[#d6b77d] hover:text-[#172033]"
            >
              ←
            </button>

            <button
              type="button"
              onClick={() => changeSlide(1)}
              aria-label="Next slide"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/25 text-white transition hover:border-[#d6b77d] hover:bg-[#d6b77d] hover:text-[#172033]"
            >
              →
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero-text-animation {
          animation: heroTextReveal 0.7s ease both;
        }

        .hero-3d-scene {
          perspective: 1200px;
          transform-style: preserve-3d;
        }

        .hero-orbit {
          animation: heroOrbit 22s linear infinite;
        }

        @keyframes heroTextReveal {
          from {
            opacity: 0;
            transform: translateY(18px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes heroOrbit {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-orbit {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
