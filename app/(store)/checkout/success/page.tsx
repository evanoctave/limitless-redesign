"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/components/CartProvider";

export default function CheckoutSuccessPage() {
  const { clear } = useCart();

  // Payment succeeded — empty the local cart.
  useEffect(() => {
    clear();
  }, [clear]);

  return (
    <div
      className="page-width section"
      style={{ textAlign: "center", maxWidth: 560, display: "flex", flexDirection: "column", gap: "1rem", alignItems: "center" }}
    >
      <p style={{ textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>
        Limitless Industry
      </p>
      <h1 style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}>
        Thank you
      </h1>
      <p style={{ opacity: 0.75 }}>
        Your order is confirmed. A receipt is on its way to your email.
        Power in Motion. Endless Elevation.
      </p>
      <Link href="/collections/catalog" className="btn">
        Continue shopping
      </Link>
    </div>
  );
}
