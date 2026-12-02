import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getVariant } from "@/lib/catalog";

interface IncomingLine {
  variantId: string;
  quantity: number;
}

export async function POST(req: Request) {
  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json(
      { error: "Checkout is not configured yet. Add STRIPE_SECRET_KEY." },
      { status: 503 },
    );
  }

  let lines: IncomingLine[];
  try {
    const body = await req.json();
    lines = body.lines;
    if (!Array.isArray(lines) || lines.length === 0) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid cart." }, { status: 400 });
  }

  const origin =
    process.env.NEXT_PUBLIC_BASE_URL ??
    req.headers.get("origin") ??
    "http://localhost:3000";

  // Build line items from trusted server-side catalog data — never trust
  // prices sent by the client.
  const line_items: {
    quantity: number;
    price_data: {
      currency: string;
      unit_amount: number;
      product_data: { name: string; images?: string[] };
    };
  }[] = [];

  for (const line of lines) {
    const found = getVariant(line.variantId);
    if (!found) {
      return NextResponse.json(
        { error: `Item no longer available.` },
        { status: 400 },
      );
    }
    const { product, variant } = found;
    if (!variant.available) {
      return NextResponse.json(
        { error: `${product.title} (${variant.title}) is sold out.` },
        { status: 400 },
      );
    }
    const qty = Number.isFinite(line.quantity)
      ? Math.max(1, Math.min(99, Math.floor(line.quantity)))
      : 1;

    const name =
      variant.title && variant.title !== "Default"
        ? `${product.title} — ${variant.title}`
        : product.title;

    // Stripe can only fetch publicly reachable https images.
    const imagePath = product.images[0]?.src;
    const images =
      origin.startsWith("https") && imagePath
        ? [`${origin}${imagePath}`]
        : undefined;

    line_items.push({
      quantity: qty,
      price_data: {
        currency: "usd",
        unit_amount: variant.price,
        product_data: { name, ...(images ? { images } : {}) },
      },
    });
  }

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      shipping_address_collection: { allowed_countries: ["US", "CA"] },
      phone_number_collection: { enabled: true },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Could not create checkout session." },
      { status: 500 },
    );
  }
}
