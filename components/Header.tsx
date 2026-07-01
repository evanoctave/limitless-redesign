"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCart } from "./CartProvider";
import styles from "./Header.module.css";

const NAV = [
  { label: "Home", href: "/home" },
  { label: "Catalog", href: "/collections/catalog" },
  { label: "Project Limitless", href: "/project-limitless" },
];

export default function Header() {
  const { count, openCart } = useCart();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  function closeMenu() {
    setMenuOpen(false);
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
    closeMenu();
  }

  return (
    <header className={styles.header}>
      <div className={`page-width ${styles.inner}`}>
        <button
          className={styles.menuToggle}
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>

        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}>
          <form className={styles.search} onSubmit={onSearch} role="search">
            <input
              type="search"
              name="q"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className={styles.searchInput}
              aria-label="Search products"
            />
            <button type="submit" className={styles.searchBtn} aria-label="Search">
              <SearchIcon />
            </button>
          </form>

          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.navLink}
              onClick={closeMenu}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div
          className={`${styles.overlay} ${menuOpen ? styles.overlayOpen : ""}`}
          onClick={closeMenu}
          aria-hidden="true"
        />

        <Link href="/home" className={styles.logo} aria-label="Limitless Industry — home">
          <Image
            src="/logo/logo.svg"
            alt="Limitless Industry"
            width={204}
            height={204}
            priority
            className={styles.logoImg}
          />
        </Link>

        <div className={styles.actions}>
          <Link href="/search" className={styles.iconBtn} aria-label="Search">
            <SearchIcon />
          </Link>
          <Link
            href="/account"
            className={`${styles.iconBtn} ${styles.accountBtn}`}
            aria-label="Account"
          >
            <PersonIcon />
          </Link>
          <button
            className={styles.iconBtn}
            aria-label={`Cart, ${count} items`}
            onClick={openCart}
          >
            <CartIcon />
            {count > 0 && <span className={styles.badge}>{count}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.5" y2="16.5" />
    </svg>
  );
}
function PersonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" />
    </svg>
  );
}
function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 7h12l-1 13H7L6 7z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}
