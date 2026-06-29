import type { Collection, Product, Variant } from "./types";

// ------------------------------------------------------------------
// Seed catalog — mirrors the live Limitless Industry store exactly
// (4 products, real prices/variants/availability, real photography).
// This is the single source of truth for the storefront. When we add
// an admin + database later, this becomes the seed data.
// ------------------------------------------------------------------

export const COLLECTIONS: Collection[] = [
  {
    handle: "catalog",
    title: "Catalog",
    description: "Every piece from Limitless Industry.",
  },
  {
    handle: "lmt-01-standard-series",
    title: "LMT 01 - Standard Series",
    description: "The Standard Series.",
  },
  {
    handle: "latest-pieces",
    title: "Latest Piece",
    description: "The newest drops.",
  },
];

export const PRODUCTS: Product[] = [
  {
    handle: "white-typo-tee",
    title: "Typography Tee",
    description: "LMT01 - Standard Series",
    series: "LMT01 - Standard Series",
    price: 9800,
    collections: ["catalog", "lmt-01-standard-series", "latest-pieces"],
    images: [
      { src: "/images/products/typography-tee-1.jpg", alt: "Typography Tee" },
    ],
    options: [
      { name: "Color", values: ["White", "Black"] },
      { name: "Size", values: ["S", "M", "L", "XL", "2XL"] },
    ],
    variants: buildVariants(
      "white-typo-tee",
      9800,
      ["White", "Black"],
      ["S", "M", "L", "XL", "2XL"],
      // all currently sold out on the live store
      () => false,
    ),
  },
  {
    handle: "thank-yah-everyday-hoodie",
    title: "Everyday Zip",
    description: "100% French Terry Cotton\n11 oz",
    series: "LMT01 - Standard Series",
    price: 24800,
    collections: ["catalog", "lmt-01-standard-series", "latest-pieces"],
    images: [
      { src: "/images/products/everyday-zip-2.png", alt: "Everyday Zip — front" },
      { src: "/images/products/everyday-zip-1.jpg", alt: "Everyday Zip — worn front" },
      { src: "/images/products/everyday-zip-3.jpg", alt: "Everyday Zip — detail" },
      { src: "/images/products/everyday-zip-4.jpg", alt: "Everyday Zip — THANK YAH back" },
    ],
    options: [{ name: "Size", values: ["S", "M", "L", "XL"] }],
    variants: sizeVariants(
      "thank-yah-everyday-hoodie",
      24800,
      ["S", "M", "L", "XL"],
      () => true,
    ),
  },
  {
    handle: "l-s-thermal",
    title: "Thermal Shirt",
    description: "LMT01 - Standard Series",
    series: "LMT01 - Standard Series",
    price: 14800,
    collections: ["catalog", "lmt-01-standard-series"],
    images: [
      { src: "/images/products/thermal-shirt-1.jpg", alt: "Thermal Shirt" },
      { src: "/images/products/thermal-shirt-2.png", alt: "Thermal Shirt — detail" },
    ],
    options: [{ name: "Size", values: ["S", "M", "L", "XL"] }],
    // live store: only XL in stock
    variants: sizeVariants(
      "l-s-thermal",
      14800,
      ["S", "M", "L", "XL"],
      (size) => size === "XL",
    ),
  },
  {
    handle: "forever-lit-lighter",
    title: "Forever Lit Lighter",
    description: "LMT06 - Object Series",
    series: "LMT06 - Object Series",
    price: 6500,
    collections: ["catalog", "lmt-01-standard-series", "latest-pieces"],
    images: [
      { src: "/images/products/forever-lit-lighter-1.png", alt: "Forever Lit Lighter" },
      { src: "/images/products/forever-lit-lighter-2.png", alt: "Forever Lit Lighter — alt" },
    ],
    options: [],
    variants: [
      {
        id: "forever-lit-lighter:default",
        title: "Default",
        options: {},
        price: 6500,
        available: true,
      },
    ],
  },
];

// ---- helpers ----

function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function sizeVariants(
  handle: string,
  price: number,
  sizes: string[],
  available: (size: string) => boolean,
): Variant[] {
  return sizes.map((size) => ({
    id: `${handle}:${slug(size)}`,
    title: size,
    options: { Size: size },
    price,
    available: available(size),
  }));
}

function buildVariants(
  handle: string,
  price: number,
  colors: string[],
  sizes: string[],
  available: (color: string, size: string) => boolean,
): Variant[] {
  const variants: Variant[] = [];
  for (const color of colors) {
    for (const size of sizes) {
      variants.push({
        id: `${handle}:${slug(color)}-${slug(size)}`,
        title: `${color} / ${size}`,
        options: { Color: color, Size: size },
        price,
        available: available(color, size),
      });
    }
  }
  return variants;
}

// ---- lookups ----

export function getProduct(handle: string): Product | undefined {
  return PRODUCTS.find((p) => p.handle === handle);
}

export function getCollection(handle: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.handle === handle);
}

export function getProductsInCollection(handle: string): Product[] {
  return PRODUCTS.filter((p) => p.collections.includes(handle));
}

export function getVariant(variantId: string): { product: Product; variant: Variant } | undefined {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (variant) return { product, variant };
  }
  return undefined;
}
