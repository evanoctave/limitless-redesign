"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/format";
import styles from "./CartDrawer.module.css";

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    detailedLines,
    subtotal,
    updateQuantity,
    removeItem,
  } = useCart();
  const [loading, setLoading] = useState(false);

  async function checkout() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: detailedLines.map((l) => ({
            variantId: l.variantId,
            quantity: l.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error ?? "Could not start checkout.");
        setLoading(false);
      }
    } catch {
      alert("Could not reach checkout. Is Stripe configured?");
      setLoading(false);
    }
  }

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""}`}
        onClick={closeCart}
        aria-hidden={!isOpen}
      />
      <aside
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ""}`}
        aria-label="Cart"
        aria-hidden={!isOpen}
      >
        <header className={styles.head}>
          <h2 className={styles.title}>Your cart</h2>
          <button className={styles.close} onClick={closeCart} aria-label="Close cart">
            ✕
          </button>
        </header>

        {detailedLines.length === 0 ? (
          <div className={styles.empty}>
            <p>Your cart is empty.</p>
            <button className="btn" onClick={closeCart}>
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <ul className={styles.lines}>
              {detailedLines.map((line) => (
                <li key={line.variantId} className={styles.line}>
                  {line.image && (
                    <Image
                      src={line.image}
                      alt={line.title}
                      width={72}
                      height={90}
                      className={styles.thumb}
                    />
                  )}
                  <div className={styles.lineInfo}>
                    <Link
                      href={`/products/${line.productHandle}`}
                      className={styles.lineTitle}
                      onClick={closeCart}
                    >
                      {line.title}
                    </Link>
                    {line.variantTitle !== "Default" && (
                      <span className={styles.lineVariant}>{line.variantTitle}</span>
                    )}
                    <span className={styles.linePrice}>{formatMoney(line.price)}</span>
                    <div className={styles.qtyRow}>
                      <div className={styles.qty}>
                        <button
                          onClick={() =>
                            updateQuantity(line.variantId, line.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          onClick={() =>
                            updateQuantity(line.variantId, line.quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        className={styles.remove}
                        onClick={() => removeItem(line.variantId)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className={styles.foot}>
              <div className={styles.subtotal}>
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <p className={styles.note}>
                Taxes and shipping calculated at checkout.
              </p>
              <button
                className="btn btn--full"
                onClick={checkout}
                disabled={loading}
              >
                {loading ? "Loading…" : "Check out"}
              </button>
              <Link href="/cart" className={styles.viewCart} onClick={closeCart}>
                View cart
              </Link>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
