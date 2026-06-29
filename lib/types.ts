// Core domain types for the Limitless Industry storefront.
// Prices are stored in integer cents to avoid floating-point money bugs.

export interface ProductImage {
  src: string;
  alt: string;
}

export interface ProductOption {
  name: string; // e.g. "Size", "Color"
  values: string[];
}

export interface Variant {
  id: string; // stable id, e.g. "white-typo-tee:white-s"
  title: string; // e.g. "White / S"
  options: Record<string, string>; // { Color: "White", Size: "S" }
  price: number; // cents
  available: boolean;
  sku?: string;
}

export interface Product {
  handle: string;
  title: string;
  description: string; // plain text; newlines become paragraphs
  series?: string; // e.g. "LMT01 - Standard Series"
  price: number; // base price in cents (from first variant)
  images: ProductImage[];
  options: ProductOption[];
  variants: Variant[];
  collections: string[]; // collection handles this product belongs to
}

export interface Collection {
  handle: string;
  title: string;
  description?: string;
}

export interface CartLine {
  variantId: string;
  productHandle: string;
  quantity: number;
}
