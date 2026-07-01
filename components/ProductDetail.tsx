"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { useCart } from "./CartProvider";
import styles from "./ProductDetail.module.css";

export default function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Default selection: first value of each option.
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const opt of product.options) init[opt.name] = opt.values[0];
    return init;
  });

  // Find the variant matching the current option selection.
  const variant = useMemo(() => {
    if (product.options.length === 0) return product.variants[0];
    return product.variants.find((v) =>
      product.options.every((opt) => v.options[opt.name] === selected[opt.name]),
    );
  }, [product, selected]);

  const available = variant?.available ?? false;

  function isValueAvailable(optName: string, value: string): boolean {
    // A value is selectable if some available variant has it together with
    // the other currently-selected options.
    return product.variants.some(
      (v) =>
        v.available &&
        v.options[optName] === value &&
        product.options.every(
          (opt) =>
            opt.name === optName || v.options[opt.name] === selected[opt.name],
        ),
    );
  }

  function addToCart() {
    if (!variant || !available) return;
    addItem(variant.id, product.handle, quantity);
  }

  return (
    <div className={`page-width ${styles.wrap}`}>
      {/* Gallery */}
      <div className={styles.gallery}>
        <div className={styles.mainImage}>
          {product.images[activeImage] && (
            <Image
              src={product.images[activeImage].src}
              alt={product.images[activeImage].alt}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 55vw"
              className={styles.mainImg}
            />
          )}
        </div>
        {product.images.length > 1 && (
          <div className={styles.thumbs}>
            {product.images.map((img, i) => (
              <button
                key={img.src}
                className={`${styles.thumb} ${i === activeImage ? styles.thumbActive : ""}`}
                onClick={() => setActiveImage(i)}
                aria-label={`View image ${i + 1}`}
              >
                <Image src={img.src} alt={img.alt} fill sizes="80px" className={styles.thumbImg} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className={styles.info}>
        {product.series && <span className={styles.series}>{product.series}</span>}
        <h1 className={styles.title}>{product.title}</h1>
        <p className={styles.price}>{formatMoney(variant?.price ?? product.price)}</p>

        {product.options.map((opt) => (
          <div key={opt.name} className={styles.optionGroup}>
            <label htmlFor={`opt-${opt.name}`} className={styles.optionLabel}>
              {opt.name}
            </label>
            <div className={styles.selectWrap}>
              <select
                id={`opt-${opt.name}`}
                className={styles.select}
                value={selected[opt.name]}
                onChange={(e) =>
                  setSelected((s) => ({ ...s, [opt.name]: e.target.value }))
                }
              >
                {opt.values.map((value) => {
                  const valueAvailable = isValueAvailable(opt.name, value);
                  return (
                    <option key={value} value={value} disabled={!valueAvailable}>
                      {value}
                      {valueAvailable ? "" : " — Sold out"}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        ))}

        <div className={styles.optionGroup}>
          <span className={styles.optionLabel}>Quantity</span>
          <div className={styles.quantity}>
            <button
              type="button"
              className={styles.qtyBtn}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
            >
              &minus;
            </button>
            <input
              type="text"
              inputMode="numeric"
              className={styles.qtyInput}
              value={quantity}
              onChange={(e) => {
                const n = parseInt(e.target.value, 10);
                setQuantity(Number.isNaN(n) ? 1 : Math.max(1, n));
              }}
              aria-label="Quantity"
            />
            <button
              type="button"
              className={styles.qtyBtn}
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>

        <button
          className="btn btn--full"
          onClick={addToCart}
          disabled={!available}
          aria-disabled={!available}
        >
          {available ? "Add to cart" : "Sold out"}
        </button>

        {product.description && (
          <div className={styles.description}>
            {product.description.split("\n").map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
