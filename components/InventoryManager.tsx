"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import styles from "./InventoryManager.module.css";

export default function InventoryManager({ products }: { products: Product[] }) {
  const router = useRouter();
  const [handle, setHandle] = useState(products[0]?.handle ?? "");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const product = products.find((p) => p.handle === handle);

  const variant = useMemo(() => {
    if (!product) return undefined;
    if (product.options.length === 0) return product.variants[0];
    return product.variants.find((v) =>
      product.options.every((opt) => {
        const chosen = selected[opt.name] ?? opt.values[0];
        return v.options[opt.name] === chosen;
      }),
    );
  }, [product, selected]);

  function selectProduct(newHandle: string) {
    setHandle(newHandle);
    setSelected({});
    setError(null);
  }

  async function toggleSoldOut() {
    if (!variant) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: variant.id, soldOut: variant.available }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to update inventory");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update inventory");
    } finally {
      setPending(false);
    }
  }

  if (!product) return null;

  return (
    <div className={styles.manager}>
      <div className={styles.row}>
        <label className={styles.label}>
          Product
          <select
            className={styles.select}
            value={handle}
            onChange={(e) => selectProduct(e.target.value)}
          >
            {products.map((p) => (
              <option key={p.handle} value={p.handle}>
                {p.title}
              </option>
            ))}
          </select>
        </label>

        {product.options.map((opt) => (
          <label key={opt.name} className={styles.label}>
            {opt.name}
            <select
              className={styles.select}
              value={selected[opt.name] ?? opt.values[0]}
              onChange={(e) =>
                setSelected((s) => ({ ...s, [opt.name]: e.target.value }))
              }
            >
              {opt.values.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {variant ? (
        <div className={styles.actionRow}>
          <span
            className={variant.available ? styles.statusInStock : styles.statusSoldOut}
          >
            {variant.available ? "In stock" : "Sold out"}
          </span>
          <button
            type="button"
            className={variant.available ? styles.btnSoldOut : styles.btnRestock}
            onClick={toggleSoldOut}
            disabled={pending}
          >
            {pending
              ? "Updating…"
              : variant.available
                ? "Mark sold out"
                : "Mark available"}
          </button>
        </div>
      ) : (
        <p className={styles.muted}>No variant matches that combination.</p>
      )}

      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}
