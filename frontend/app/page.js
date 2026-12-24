
import Link from "next/link";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import FeaturedProducts from "./components/FeaturedProducts";
import Footer from "./components/Footer";

const categories = [
  {
    title: "Pashmina Shawls",
    description: "Softness and timeless elegance",
    image: "/images/shawls/shwal%20(1).jpg",
    href: "/products?category=Pashmina",
  },
  {
    title: "Embroidered Shawls",
    description: "Traditional detailed designs",
    image: "/images/shawls/shwal%20(2).jpg",
    href: "/products?category=Embroidered",
  },
  {
    title: "Winter Collection",
    description: "Warmth for colder days",
    image: "/images/shawls/shwal%20(3).jpg",
    href: "/products?season=winter",
  },
  {
    title: "Designer Shawls",
    description: "Distinctive styles for every occasion",
    image: "/images/shawls/shwal%20(4).jpg",
    href: "/products?category=Designer",
  },
];

const benefits = [
  ["✦", "Premium Quality", "Carefully selected designs"],
  ["♧", "Nationwide Delivery", "Delivery across Pakistan"],
  ["◇", "Easy Ordering", "Simple shopping experience"],
  ["♡", "Customer Support", "Help with your orders"],
];

export default function HomePage() {
  return (
    <main className="theme-bg theme-text min-h-screen overflow-hidden">
      <Navbar />

      <section id="home">
        <HeroSection />
      </section>

      <section className="benefits-strip">
        <div className="container-main benefits-grid">
          {benefits.map(([icon, title, description], index) => (
            <div
              key={title}
              className="benefit-item"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className="benefit-icon">{icon}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" className="container-main section-space">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE OUR COLLECTION</p>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-description">
              Find a style that matches your taste and occasion.
            </p>
          </div>

          <Link href="/products" className="text-link">
            View All Shawls →
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <Link
              href={category.href}
              key={category.title}
              className="category-card category-card-3d"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="category-image-wrap">
                <img
                  src={category.image}
                  alt={category.title}
                  loading="lazy"
                />
                <span className="category-arrow">↗</span>
              </div>

              <div className="category-info">
                <h3>{category.title}</h3>
                <p>{category.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="collection" className="container-main section-space">
        <div className="collection-banner">
          <div className="collection-content">
            <p className="eyebrow">MAZHAR SIGNATURE COLLECTION</p>
            <h2>Tradition Woven Into Every Detail.</h2>
            <p>
              Discover shawls that combine traditional craftsmanship,
              comfort and modern elegance.
            </p>

            <Link href="/products" className="gold-button">
              Explore Collection →
            </Link>
          </div>

          <div className="collection-image">
            <img
              src="/images/shawls/shwal%20(5).jpg"
              alt="Mazhar signature collection"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <section id="featured">
        <FeaturedProducts />
      </section>

      <section className="container-main section-space">
        <div className="new-arrivals-banner">
          <div>
            <p className="eyebrow">FRESH STYLES</p>
            <h2>Discover New Arrivals</h2>
            <p>Explore the latest additions to our collection.</p>
          </div>

          <Link href="/products?sort=newest" className="gold-button">
            Shop New Arrivals →
          </Link>
        </div>
      </section>

      {/* ABOUT / OUR STORY */}
      <section
        id="about"
        className="container-main py-24 text-center"
      >
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[4px] text-[#a7834d]">
            OUR STORY
          </p>

          <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            More Than a Shawl.
            <span className="mt-2 block italic text-[#b28c4e]">
              A Touch of Elegance.
            </span>
          </h2>

          <p className="theme-muted mx-auto mt-7 max-w-3xl text-sm leading-8 sm:text-base">
            At Mazhar Shawl Center, we believe that true elegance lies
            in the details. Our collection celebrates the beauty of
            traditional shawls, bringing together graceful designs,
            beautiful textures and effortless comfort. Whether you are
            dressing for a special occasion or adding warmth to your
            everyday style, we aim to help you find a piece that feels
            uniquely yours. Discover timeless style, thoughtfully
            selected for every moment.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm font-semibold">
            <span className="transition duration-300 hover:-translate-y-1 hover:text-[#b28c4e]">
              ✦ Timeless Designs
            </span>

            <span className="transition duration-300 hover:-translate-y-1 hover:text-[#b28c4e]">
              ✦ Elegant Collection
            </span>

            <span className="transition duration-300 hover:-translate-y-1 hover:text-[#b28c4e]">
              ✦ Comfort & Style
            </span>
          </div>

          <Link
            href="/products"
            className="gold-button mt-9 inline-flex"
          >
            Explore Our Collection →
          </Link>
        </div>
      </section>

      <section className="container-main section-space">
        <div className="trust-panel">
          <p className="eyebrow">THE MAZHAR PROMISE</p>
          <h2 className="section-title">Elegance You Can Feel.</h2>
          <p>
            Every collection is selected with attention to design,
            comfort and timeless style.
          </p>

          <div className="trust-stats">
            <div>
              <strong>Premium</strong>
              <span>Selected Designs</span>
            </div>

            <div>
              <strong>Pakistan</strong>
              <span>Nationwide Reach</span>
            </div>

            <div>
              <strong>Customer First</strong>
              <span>Shopping Experience</span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-main section-space">
        <div className="quick-links-panel">
          <p className="eyebrow">EXPLORE MAZHAR</p>
          <h2 className="section-title">
            Your Shopping, All in One Place
          </h2>

          <div className="quick-links-grid">
            <Link href="/products">Shop All Products ↗</Link>
            <Link href="/cart">Shopping Cart ↗</Link>
            <Link href="/checkout">Checkout ↗</Link>
            <Link href="/track-order">Track Your Order ↗</Link>
            <Link href="/#about">About Us ↗</Link>
            <Link href="/#contact">Contact Us ↗</Link>
            <Link href="/admin/login">Admin Portal ↗</Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
