
import Link from "next/link";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    path: "M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V10H7.5v3h2.8v8h3.2Z",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2H7Zm5 2.3a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm0 2.2a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Zm5.7-3.1a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z",
  },
  {
    name: "X",
    href: "https://x.com/",
    path: "M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.3L5.6 22H2.4l7.3-8.4L1.8 2h6.4l4.4 6.7L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z",
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/",
    path: "M19.6 6.2a5.2 5.2 0 0 1-3.2-1.1V15a6 6 0 1 1-6-6c.4 0 .8 0 1.2.1v3.1a3 3 0 1 0 2 2.8V2h3a5.2 5.2 0 0 0 3 3.2v1Z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/",
    path: "M23 7.1a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.5A3 3 0 0 0 1 7.1 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.9 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.9 31 31 0 0 0-.5-4.9ZM9.5 15.5v-7l6 3.5-6 3.5Z",
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/92XXXXXXXXXX",
    path: "M12 2a9.9 9.9 0 0 0-8.5 15l-1 4.8 4.9-1.3A10 10 0 1 0 12 2Zm0 2a8 8 0 0 1 0 16 7.9 7.9 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 0 1 12 4Zm-3 3.5c-.2 0-.5.1-.7.4-.2.2-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.9 4.4 3.9 2.2.9 2.7.7 3.2.6.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.2l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.2-.4-2.2-1.3-.8-.7-1.3-1.6-1.5-1.9-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.8c-.2-.4-.4-.4-.6-.4H9Z",
  },
];

function SocialIcon({ name, path }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
      <path d={path} />
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-logo">
            <span className="brand-mark">M</span>
            <span>
              <strong>Mazhar Shawl Center</strong>
              <small>PREMIUM SHAWL COLLECTION</small>
            </span>
          </Link>

          <p>
            Discover timeless elegance, traditional craftsmanship and
            carefully selected shawls for every season and occasion.
          </p>

          <div className="footer-socials" aria-label="Social media links">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                title={social.name}
              >
                <SocialIcon name={social.name} path={social.path} />
              </a>
            ))}
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link href="/">Home</Link>
          <Link href="/products">Shop All Shawls</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/products?sort=newest">New Arrivals</Link>
          <Link href="/products?featured=true">Best Sellers</Link>
        </div>

        <div className="footer-column">
          <h3>Customer Care</h3>
          <Link href="/track-order">Track Your Order</Link>
          <Link href="/cart">Shopping Cart</Link>
          <Link href="/checkout">Checkout</Link>
          <a href="/#about">About Us</a>
          <a href="/#contact">Contact Us</a>
        </div>

        <div className="footer-column footer-contact">
          <h3>Get In Touch</h3>
          <p>Have a question about your order or our collection?</p>
          <a href="tel:+92XXXXXXXXXX">+92 XXX XXXXXXX</a>
          <a href="mailto:info@mazharshawlcenter.com">
            info@mazharshawlcenter.com
          </a>
          <a href="https://wa.me/92XXXXXXXXXX" target="_blank" rel="noreferrer">
            Chat on WhatsApp
          </a>
          <span>Pakistan</span>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {year} Mazhar Shawl Center. All rights reserved.</p>
        <p>Traditional Elegance · Premium Comfort</p>
      </div>
    </footer>
  );
}
