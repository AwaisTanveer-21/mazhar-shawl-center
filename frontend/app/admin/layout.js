
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AdminProvider, useAdmin } from "../../context/AdminContext";

function AdminLayoutContent({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, loading, logout } = useAdmin();

  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("mazhar-admin-theme");
      setDarkMode(savedTheme === "dark");
    } catch {
      setDarkMode(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoginPage && !loading && !admin) {
      router.replace("/admin/login");
    }
  }, [admin, loading, isLoginPage, router]);

  function toggleTheme() {
    setDarkMode((current) => {
      const next = !current;

      try {
        localStorage.setItem(
          "mazhar-admin-theme",
          next ? "dark" : "light"
        );
      } catch {}

      return next;
    });
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/admin/login");
    }
  }

  if (isLoginPage) {
    return (
      <div
        className="admin-root"
        data-admin-theme={darkMode ? "dark" : "light"}
      >
        {children}
        <AdminThemeStyles />
      </div>
    );
  }

  if (loading || !admin) {
    return (
      <div className="admin-loading-screen">
        <div className="admin-loading-spinner" />
        <p>Preparing your dashboard...</p>
        <AdminThemeStyles />
      </div>
    );
  }

  const navItems = [
    {
      label: "Dashboard",
      href: "/admin/dashboard",
      icon: "▦",
    },
    {
      label: "Products",
      href: "/admin/products",
      icon: "◇",
    },
    {
      label: "Orders",
      href: "/admin/orders",
      icon: "▤",
    },
  ];

  return (
    <div
      className="admin-root"
      data-admin-theme={darkMode ? "dark" : "light"}
    >
      {mobileMenuOpen && (
        <button
          type="button"
          className="admin-mobile-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${
          mobileMenuOpen ? "admin-sidebar-open" : ""
        }`}
      >
        <Link href="/admin/dashboard" className="admin-brand">
          <span className="admin-brand-mark">M</span>
          <span>
            <strong>MAZHAR</strong>
            <small>ADMINISTRATION</small>
          </span>
        </Link>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-navigation">
          {navItems.map((item) => {
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-link ${
                  active ? "admin-nav-active" : ""
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                <span>{item.label}</span>
                {active && <span className="admin-nav-indicator" />}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-divider" />

          <button
            type="button"
            className="admin-theme-button"
            onClick={toggleTheme}
          >
            <span>{darkMode ? "☀" : "☾"}</span>
            <span>{darkMode ? "Light mode" : "Dark mode"}</span>
          </button>

          <button
            type="button"
            className="admin-logout-button"
            onClick={handleLogout}
          >
            <span>↗</span>
            Sign out
          </button>

          <div className="admin-sidebar-footer">
            MAZHAR SHAWL CENTER
            <span>ADMIN PANEL</span>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>

            <div>
              <span className="admin-topbar-eyebrow">
                MAZHAR SHAWL CENTER
              </span>
              <h1>Management Portal</h1>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              type="button"
              className="admin-topbar-theme"
              onClick={toggleTheme}
              aria-label="Toggle admin theme"
            >
              {darkMode ? "☀" : "☾"}
            </button>

            <div className="admin-user">
              <span className="admin-user-avatar">
                {(admin.name || admin.email || "A")
                  .charAt(0)
                  .toUpperCase()}
              </span>
              <span className="admin-user-details">
                <strong>{admin.name || "Administrator"}</strong>
                <small>Administrator</small>
              </span>
            </div>
          </div>
        </header>

        <main className="admin-content">{children}</main>
      </div>

      <AdminThemeStyles />
    </div>
  );
}

function AdminThemeStyles() {
  return (
    <style jsx global>{`
      .admin-root {
        --admin-bg: #f5f2ec;
        --admin-surface: #ffffff;
        --admin-surface-soft: #f0ece4;
        --admin-text: #172033;
        --admin-muted: #77736d;
        --admin-border: #e5ded3;
        --admin-navy: #172033;
        --admin-gold: #d6b77d;
        min-height: 100vh;
        display: flex;
        background: var(--admin-bg);
        color: var(--admin-text);
        transition: background 0.3s ease, color 0.3s ease;
      }

      .admin-root[data-admin-theme="dark"] {
        --admin-bg: #101827;
        --admin-surface: #192538;
        --admin-surface-soft: #223149;
        --admin-text: #f4f0e8;
        --admin-muted: #a7afbd;
        --admin-border: #344157;
        --admin-navy: #0c1422;
      }

      .admin-root *,
      .admin-loading-screen * {
        box-sizing: border-box;
      }

      .admin-sidebar {
        position: fixed;
        inset: 0 auto 0 0;
        z-index: 50;
        display: flex;
        flex-direction: column;
        width: 260px;
        padding: 28px 18px 20px;
        background: var(--admin-navy);
        color: #fff;
        border-right: 1px solid rgba(214, 183, 125, 0.2);
      }

      .admin-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 4px 8px 34px;
        color: #fff;
      }

      .admin-brand-mark {
        display: grid;
        width: 44px;
        height: 44px;
        place-items: center;
        border: 1px solid var(--admin-gold);
        color: var(--admin-gold);
        font: 28px Georgia, serif;
        transform: rotate(-5deg);
      }

      .admin-brand strong,
      .admin-brand small {
        display: block;
      }

      .admin-brand strong {
        font-size: 15px;
        letter-spacing: 0.16em;
      }

      .admin-brand small {
        margin-top: 5px;
        color: var(--admin-gold);
        font-size: 9px;
        letter-spacing: 0.19em;
      }

      .admin-sidebar-label {
        padding: 0 12px 12px;
        color: #8d96a6;
        font-size: 10px;
        letter-spacing: 0.16em;
      }

      .admin-navigation {
        display: grid;
        gap: 8px;
      }

      .admin-nav-link {
        position: relative;
        display: flex;
        align-items: center;
        gap: 13px;
        min-height: 48px;
        padding: 0 13px;
        border: 1px solid transparent;
        border-radius: 9px;
        color: #c6ccd6;
        font-size: 13px;
        transition: 0.25s ease;
      }

      .admin-nav-link:hover {
        transform: translateX(3px);
        background: rgba(255, 255, 255, 0.06);
        color: #fff;
      }

      .admin-nav-active {
        border-color: rgba(214, 183, 125, 0.28);
        background: rgba(214, 183, 125, 0.12);
        color: var(--admin-gold);
      }

      .admin-nav-icon {
        width: 20px;
        font-size: 19px;
        text-align: center;
      }

      .admin-nav-indicator {
        width: 5px;
        height: 5px;
        margin-left: auto;
        border-radius: 50%;
        background: var(--admin-gold);
      }

      .admin-sidebar-bottom {
        display: grid;
        gap: 10px;
        margin-top: auto;
      }

      .admin-sidebar-divider {
        height: 1px;
        margin: 12px 0;
        background: rgba(255, 255, 255, 0.13);
      }

      .admin-theme-button,
      .admin-logout-button {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 43px;
        padding: 0 12px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        color: #d8dce3;
        text-align: left;
        font-size: 12px;
        cursor: pointer;
        transition: 0.2s ease;
      }

      .admin-theme-button:hover,
      .admin-logout-button:hover {
        background: rgba(255, 255, 255, 0.08);
        color: var(--admin-gold);
      }

      .admin-sidebar-footer {
        padding: 18px 8px 0;
        color: #a9afbb;
        font-size: 9px;
        letter-spacing: 0.12em;
        line-height: 1.8;
      }

      .admin-sidebar-footer span {
        display: block;
        color: var(--admin-gold);
      }

      .admin-main {
        width: calc(100% - 260px);
        min-height: 100vh;
        margin-left: 260px;
      }

      .admin-topbar {
        position: sticky;
        top: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 84px;
        padding: 12px 32px;
        border-bottom: 1px solid var(--admin-border);
        background: var(--admin-surface);
      }

      .admin-topbar-left,
      .admin-topbar-right,
      .admin-user {
        display: flex;
        align-items: center;
      }

      .admin-topbar-left {
        gap: 14px;
      }

      .admin-topbar-eyebrow {
        color: var(--admin-muted);
        font-size: 9px;
        letter-spacing: 0.16em;
      }

      .admin-topbar h1 {
        margin: 5px 0 0;
        font: 21px Georgia, serif;
      }

      .admin-topbar-right {
        gap: 20px;
      }

      .admin-topbar-theme {
        width: 38px;
        height: 38px;
        border: 1px solid var(--admin-border);
        border-radius: 50%;
        background: var(--admin-surface);
        color: var(--admin-text);
        cursor: pointer;
      }

      .admin-user {
        gap: 10px;
      }

      .admin-user-avatar {
        display: grid;
        width: 38px;
        height: 38px;
        place-items: center;
        border-radius: 50%;
        background: var(--admin-navy);
        color: var(--admin-gold);
        font-weight: 700;
      }

      .admin-user-details strong,
      .admin-user-details small {
        display: block;
      }

      .admin-user-details strong {
        font-size: 12px;
      }

      .admin-user-details small {
        margin-top: 3px;
        color: var(--admin-muted);
        font-size: 10px;
      }

      .admin-content {
        min-height: calc(100vh - 84px);
        padding: 30px;
        background: var(--admin-bg);
      }

      .admin-menu-button,
      .admin-mobile-backdrop {
        display: none;
      }

      .admin-loading-screen {
        display: grid;
        min-height: 100vh;
        place-content: center;
        justify-items: center;
        gap: 14px;
        background: #f5f2ec;
        color: #172033;
        font: 13px Arial, sans-serif;
      }

      .admin-loading-spinner {
        width: 38px;
        height: 38px;
        border: 3px solid #e5ded3;
        border-top-color: #a7834d;
        border-radius: 50%;
        animation: admin-spin 0.8s linear infinite;
      }

      @keyframes admin-spin {
        to {
          transform: rotate(360deg);
        }
      }

      @media (max-width: 900px) {
        .admin-sidebar {
          transform: translateX(-100%);
          transition: transform 0.3s ease;
        }

        .admin-sidebar-open {
          transform: translateX(0);
        }

        .admin-main {
          width: 100%;
          margin-left: 0;
        }

        .admin-menu-button {
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border: 1px solid var(--admin-border);
          border-radius: 8px;
          background: var(--admin-surface);
          color: var(--admin-text);
          cursor: pointer;
        }

        .admin-mobile-backdrop {
          position: fixed;
          inset: 0;
          z-index: 40;
          display: block;
          border: 0;
          background: rgba(0, 0, 0, 0.48);
        }
      }

      @media (max-width: 600px) {
        .admin-topbar {
          min-height: 72px;
          padding: 10px 14px;
        }

        .admin-topbar h1 {
          font-size: 17px;
        }

        .admin-topbar-eyebrow {
          font-size: 8px;
        }

        .admin-user-details {
          display: none;
        }

        .admin-topbar-right {
          gap: 10px;
        }

        .admin-content {
          padding: 18px 13px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .admin-root *,
        .admin-loading-screen * {
          animation-duration: 0.01ms !important;
          transition-duration: 0.01ms !important;
        }
      }
    `}</style>
  );
}

export default function AdminLayout({ children }) {
  return (
    <AdminProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminProvider>
  );
}
