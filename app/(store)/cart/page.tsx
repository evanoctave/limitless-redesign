"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import { formatMoney } from "@/lib/format";
import styles from "./cart.module.css";

export default function CartPage() {
  const { detailedLines, subtotal, updateQuantity, removeItem } = useCart();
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
      if (data.url) window.location.href = data.url;
      else {
        alert(data.error ?? "Could not start checkout.");
        setLoading(false);
      }
    } catch {
      alert("Could not reach checkout. Is Stripe configured?");
      setLoading(false);
    }
  }

  return (
    <div className="page-width section">
      {detailedLines.length === 0 ? (
        <div className={styles.empty}>
          <h1 className={styles.emptyTitle}>Your cart is empty</h1>
          <Link href="/collections/catalog" className="btn">
            Continue shopping
          </Link>
          <p className={styles.account}>
            <span className={styles.accountHead}>Have an account?</span>
            <br />
            <Link href="/account" className={styles.accountLink}>
              Log in
            </Link>{" "}
            to check out faster.
          </p>
        </div>
      ) : (
        <>
        <h1 className={styles.title}>Your cart</h1>
        <div className={styles.layout}>
          <ul className={styles.lines}>
            {detailedLines.map((line) => (
              <li key={line.variantId} className={styles.line}>
                {line.image && (
                  <Image
                    src={line.image}
                    alt={line.title}
                    width={110}
                    height={140}
                    className={styles.thumb}
                  />
                )}
                <div className={styles.lineMain}>
                  <Link href={`/products/${line.productHandle}`} className={styles.lineTitle}>
                    {line.title}
                  </Link>
                  {line.variantTitle !== "Default" && (
                    <span className={styles.lineVariant}>{line.variantTitle}</span>
                  )}
                  <span className={styles.linePrice}>{formatMoney(line.price)}</span>
                  <div className={styles.controls}>
                    <div className={styles.qty}>
                      <button onClick={() => updateQuantity(line.variantId, line.quantity - 1)}>−</button>
                      <span>{line.quantity}</span>
                      <button onClick={() => updateQuantity(line.variantId, line.quantity + 1)}>+</button>
                    </div>
                    <button className={styles.remove} onClick={() => removeItem(line.variantId)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className={styles.lineTotal}>
                  {formatMoney(line.price * line.quantity)}
                </div>
              </li>
            ))}
          </ul>

          <aside className={styles.summary}>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <p className={styles.note}>Taxes and shipping calculated at checkout.</p>
            <button className="btn btn--full" onClick={checkout} disabled={loading}>
              {loading ? "Loading…" : "Check out"}
            </button>
          </aside>
        </div>
        </>
      )}
    </div>
  );
}
