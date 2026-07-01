import { promises as fs } from "fs";
import path from "path";
import { PRODUCTS } from "./catalog";
import type { Product } from "./types";

// Admin-controlled sold-out overrides, layered on top of the catalog's
// baked-in variant availability. Lightweight JSON-file store, same pattern
// as lib/orders.ts. Server-only (uses `fs`) — never import this from a
// client component; client code should keep using lib/catalog.ts directly.

const DATA_DIR = path.join(process.cwd(), "data");
const INVENTORY_FILE = path.join(DATA_DIR, "inventory.json");

async function readSoldOutIds(): Promise<string[]> {
  try {
    const raw = await fs.readFile(INVENTORY_FILE, "utf8");
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export async function getSoldOutVariantIds(): Promise<Set<string>> {
  return new Set(await readSoldOutIds());
}

export async function setVariantSoldOut(
  variantId: string,
  soldOut: boolean,
): Promise<void> {
  const ids = new Set(await readSoldOutIds());
  if (soldOut) ids.add(variantId);
  else ids.delete(variantId);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    INVENTORY_FILE,
    JSON.stringify([...ids], null, 2),
    "utf8",
  );
}

function applyOverrides(product: Product, soldOut: Set<string>): Product {
  if (soldOut.size === 0) return product;
  return {
    ...product,
    variants: product.variants.map((v) =>
      soldOut.has(v.id) ? { ...v, available: false } : v,
    ),
  };
}

export async function getProductsWithInventory(): Promise<Product[]> {
  const soldOut = await getSoldOutVariantIds();
  return PRODUCTS.map((p) => applyOverrides(p, soldOut));
}

export async function getProductWithInventory(
  handle: string,
): Promise<Product | undefined> {
  const product = PRODUCTS.find((p) => p.handle === handle);
  if (!product) return undefined;
  const soldOut = await getSoldOutVariantIds();
  return applyOverrides(product, soldOut);
}

export async function getProductsInCollectionWithInventory(
  handle: string,
): Promise<Product[]> {
  const soldOut = await getSoldOutVariantIds();
  return PRODUCTS.filter((p) => p.collections.includes(handle)).map((p) =>
    applyOverrides(p, soldOut),
  );
}
