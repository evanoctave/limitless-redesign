import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { saveOrder } from "@/lib/orders";

// Stripe webhook: records an order when a Checkout Session is paid.
// Configure the endpoint URL (https://yourdomain/api/webhook) and put the
// signing secret in STRIPE_WEBHOOK_SECRET.

export async function POST(req: Request) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const body = await req.text(); // raw body required for verification

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    try {
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        limit: 100,
      });
      await saveOrder({
        id: session.id,
        createdAt: new Date().toISOString(),
        email: session.customer_details?.email ?? null,
        name: session.customer_details?.name ?? null,
        total: session.amount_total ?? 0,
        currency: session.currency ?? "usd",
        status: "paid",
        items: lineItems.data.map((li) => ({
          description: li.description ?? "Item",
          quantity: li.quantity ?? 1,
          amount: li.amount_total ?? 0,
        })),
      });
    } catch (err) {
      console.error("Failed to record order:", err);
      // Return 200 anyway so Stripe doesn't retry forever on our storage bug;
      // log it for manual reconciliation.
    }
  }

  return NextResponse.json({ received: true });
}
