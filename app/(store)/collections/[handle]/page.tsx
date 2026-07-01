import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProductGrid from "@/components/ProductGrid";
import { COLLECTIONS, getCollection } from "@/lib/catalog";
import { getProductsInCollectionWithInventory } from "@/lib/inventory";
import styles from "./collection.module.css";

export const dynamic = "force-dynamic"; // reflect admin sold-out toggles immediately

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const collection = getCollection(handle);
  return { title: collection?.title ?? "Collection" };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const collection = getCollection(handle);
  if (!collection) notFound();

  const products = await getProductsInCollectionWithInventory(handle);

  return (
    <div className="page-width section">
      <header className={styles.head}>
        <h1 className={styles.title}>{collection.title}</h1>
      </header>
      <ProductGrid products={products} columns={1} />
    </div>
  );
}
