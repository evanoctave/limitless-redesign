import type { Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import styles from "./ProductGrid.module.css";

export default function ProductGrid({
  products,
  columns = 4,
}: {
  products: Product[];
  columns?: 2 | 4;
}) {
  if (products.length === 0) {
    return <p className={styles.empty}>No products yet.</p>;
  }
  const className =
    columns === 2 ? `${styles.grid} ${styles.cols2}` : styles.grid;
  return (
    <div className={className}>
      {products.map((p) => (
        <ProductCard key={p.handle} product={p} />
      ))}
    </div>
  );
}
