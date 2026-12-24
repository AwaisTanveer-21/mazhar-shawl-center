"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "New Arrivals", href: "/products?sort=newest" },
  { label: "Best Sellers", href: "/products?featured=true" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

function Icon({ name }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
    cart: <><path d="M3 3h2l2.2 12.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 8H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const updateCart = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("mazhar-cart") || "[]");
        setCartCount(
          cart.reduce((total, item) => total + Number(item.quantity || 0), 0)
        );
      } catch {
        setCartCount(0);
      }
    };

    const saved = localStorage.getItem("mazhar-theme");
    const isDark = saved === "dark";

    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    updateCart();

    window.addEventListener("storage", updateCart);
    window.addEventListener("mazhar-cart-updated", updateCart);

    return () => {
      window.removeEventListener("storage", updateCart);
      window.removeEventListener("mazhar-cart-updated", updateCart);
    };
  }, []);

  function toggleTheme() {
    const next = !darkMode;

    const applyTheme = () => {
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("mazhar-theme", next ? "dark" : "light");
      setDarkMode(next);
    };

    if (document.startViewTransition) {
      document.startViewTransition(applyTheme);
    } else {
      applyTheme();
    }
  }

  function submitSearch(event) {
    event.preventDefault();
    const value = search.trim();
    if (!value) return;

    router.push(`/products?search=${encodeURIComponent(value)}`);
    setMenuOpen(false);
  }

  return (
    <header className="site-header sticky top-0 z-50 fixed">
      <div className="site-header-inner">
        <Link href="/" className="brand-lockup" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">M</span>
          <span className="brand-copy">
            <strong>Mazhar</strong>
            <span>SHAWL CENTER</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href}>{link.label}</Link>
          ))}
        </nav>

        <div className="header-actions">
          <form className="header-search" onSubmit={submitSearch}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shawls..."
              aria-label="Search shawls"
            />
            <button type="submit" aria-label="Search">
              <Icon name="search"/>
            </button>
          </form>

          <button
            type="button"
            onClick={toggleTheme}
            className="theme-toggle"
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Light mode" : "Dark mode"}
          >
            <Icon name={darkMode ? "sun" : "moon"}/>
          </button>

          <Link href="/cart" className="header-cart" aria-label={`Cart, ${cartCount} items`}>
            <Icon name="cart"/>
            <span className="cart-count">{cartCount}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu-button"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            <span>{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav-panel">
          <form className="mobile-search" onSubmit={submitSearch}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shawls..."
              aria-label="Search shawls"
            />
            <button type="submit"><Icon name="search"/></button>
          </form>

          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}<span>→</span>
            </Link>
          ))}

          <Link href="/track-order" onClick={() => setMenuOpen(false)}>
            Track Your Order <span>→</span>
          </Link>

          <Link href="/cart" onClick={() => setMenuOpen(false)}>
            Shopping Cart ({cartCount}) <span>→</span>
          </Link>

          <Link href="/admin/login" onClick={() => setMenuOpen(false)}>
            Admin Login <span>→</span>
          </Link>

          <button type="button" className="mobile-theme-toggle" onClick={toggleTheme}>
            <Icon name={darkMode ? "sun" : "moon"}/>
            {darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          </button>
        </div>
      )}

      <style jsx global>{`
        ::view-transition-old(root),
        ::view-transition-new(root) {
          animation-duration: .35s;
        }
      `}</style>
    </header>
  );
}