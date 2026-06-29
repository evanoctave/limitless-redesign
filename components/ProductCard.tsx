import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product }: { product: Product }) {
  const soldOut = product.variants.every((v) => !v.available);
  const primary = product.images[0];
  const secondary = product.images[1];

  return (
    <Link href={`/products/${product.handle}`} className={styles.card}>
      <div className={styles.media}>
        {primary && (
          <Image
            src={primary.src}
            alt={primary.alt}
            fill
            sizes="(max-width: 800px) 50vw, 25vw"
            className={`${styles.img} ${secondary ? styles.imgPrimary : ""}`}
          />
        )}
        {secondary && (
          <Image
            src={secondary.src}
            alt={secondary.alt}
            fill
            sizes="(max-width: 800px) 50vw, 25vw"
            className={`${styles.img} ${styles.imgSecondary}`}
          />
        )}
        {soldOut && <span className={styles.badge}>Sold out</span>}
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{product.title}</h3>
        <span className={styles.price}>{formatMoney(product.price)}</span>
      </div>
    </Link>
  );
}
