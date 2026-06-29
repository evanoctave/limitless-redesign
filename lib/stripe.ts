import Stripe from "stripe";

// Lazily create the Stripe client so the app still builds/runs without keys
// (storefront works; only checkout requires STRIPE_SECRET_KEY).
let stripe: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (stripe) return stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  stripe = new Stripe(key);
  return stripe;
}
