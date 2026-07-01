import Image from "next/image";
import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { getCollection } from "@/lib/catalog";
import { getProductsInCollectionWithInventory } from "@/lib/inventory";
import styles from "./page.module.css";

export const dynamic = "force-dynamic"; // reflect admin sold-out toggles immediately

export default async function HomePage() {
  const featured = getCollection("lmt-01-standard-series");
  const products = await getProductsInCollectionWithInventory(
    "lmt-01-standard-series",
  );

  return (
    <>
      {/* Banner 1 — full-bleed image with Shop Now (overlaid on desktop, below on mobile) */}
      <section className={styles.bannerWrap}>
        <div className={styles.banner}>
          <Image
            src="/images/banners/banner-1.jpg"
            alt="Limitless Industry"
            width={1728}
            height={2304}
            priority
            sizes="100vw"
            className={styles.bannerImg}
          />
        </div>
        <div className={styles.shopNow1}>
          <Link href="/collections/catalog" className="btn btn--secondary">
            Shop now
          </Link>
        </div>
      </section>

      {/* Banner 2 — full-bleed image (no text overlay) */}
      <section className={styles.banner}>
        <Image
          src="/images/banners/banner-2.jpg"
          alt="THANK YAH"
          width={1728}
          height={2304}
          sizes="100vw"
          className={styles.bannerImg}
        />
      </section>

      {/* Featured collection */}
      <section className={styles.featured}>
        <div className="page-width">
          <Link
            href="/collections/lmt-01-standard-series"
            className={styles.featuredTitle}
          >
            {featured?.title}
          </Link>
          <ProductGrid products={products} columns={4} />
        </div>
      </section>
    </>
  );
}
