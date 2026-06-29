# Limitless Industry — Storefront

> Limitless industry redesign, so Rae can stop paying for services his
> brother-in-law — basically — can do for free.

A self-hosted e-commerce storefront for **Limitless Industry**, rebuilt off
Shopify. Same look and feel (white + electric-blue `#2F56FA`, monospace type),
same catalog, real Stripe checkout, a simple admin — running on your own server,
no monthly Shopify fee.

Built with **Next.js 16 (App Router) + TypeScript + React 19**. Styling is plain
CSS (no framework) so it stays easy to read and edit.

---

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # then edit .env.local
npm run dev                  # http://localhost:3000
```

The storefront works immediately. **Checkout** needs Stripe keys (below).

---

## Configuration (`.env.local`)

| Variable | What it's for |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe secret key. Use `sk_test_…` while developing. Required for checkout. |
| `STRIPE_WEBHOOK_SECRET` | Signing secret so paid orders get recorded. From `stripe listen` or the dashboard. |
| `NEXT_PUBLIC_BASE_URL` | Public site URL. `http://localhost:3000` locally, `https://limitlessindustry.us` in prod. |
| `ADMIN_PASSWORD` | Password for the `/admin` dashboard. **Change this.** |

---

## Stripe checkout

1. Create a free account at <https://dashboard.stripe.com>.
2. Copy your **test** secret key into `STRIPE_SECRET_KEY`.
3. Forward webhooks to your local server so orders get recorded:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhook
   ```
   Copy the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`.
4. Add something to the cart → **Check out** → use Stripe's test card
   `4242 4242 4242 4242`, any future expiry/CVC.
5. The paid order shows up in **`/admin`**.

Prices and availability are validated **server-side** from `lib/catalog.ts` on
every checkout — the client can't tamper with prices. Switch the test key for a
live key (`sk_live_…`) when you're ready to take real money.

---

## Managing the store

- **Products / prices / sizes / stock:** edit `lib/catalog.ts` and redeploy.
  (Each product has variants with an `available` flag — flip it to mark sold
  out / back in stock.) An editable product admin is the next milestone.
- **Product photos / banners / logo:** drop files in `public/images` and
  `public/logo`, then reference them from the catalog.
- **Orders:** view at `/admin` (password from `ADMIN_PASSWORD`). Orders are
  stored in `data/orders.json` (gitignored — it holds customer data).

---

## Project structure

```
app/
  (store)/            storefront (home, collections, products, cart, search, …)
  admin/              password-gated dashboard (orders + inventory)
  api/
    checkout/         creates a Stripe Checkout Session from the cart
    webhook/          records paid orders (Stripe → data/orders.json)
    admin/            admin login / logout
components/           Header, Footer, CartProvider, CartDrawer, ProductCard, …
lib/
  catalog.ts          THE catalog — products, variants, collections
  orders.ts           JSON-file order store
  stripe.ts           Stripe client
  format.ts           money formatting
public/images, public/logo   real brand assets
proxy.ts              protects /admin/* (Next 16 "proxy" middleware)
```

---

## Deploy to your Linux VPS

You need: Node 20+ and a reverse proxy (nginx). One-time setup, then redeploy
is just `git pull && npm ci && npm run build && pm2 restart limitless`.

**1. Build and run the app**

```bash
git clone <your-repo> /var/www/limitless && cd /var/www/limitless
npm ci
# create .env.local with PROD values:
#   STRIPE_SECRET_KEY=sk_live_…
#   STRIPE_WEBHOOK_SECRET=whsec_…   (from the dashboard endpoint below)
#   NEXT_PUBLIC_BASE_URL=https://limitlessindustry.us
#   ADMIN_PASSWORD=<something strong>
npm run build
npx pm2 start "npm run start" --name limitless   # keeps it running + restarts on boot
npx pm2 save
```

Next runs on port 3000 by default (`PORT=3000`).

**2. nginx reverse proxy** (`/etc/nginx/sites-available/limitless`)

```nginx
server {
  server_name limitlessindustry.us www.limitlessindustry.us;
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

```bash
ln -s /etc/nginx/sites-available/limitless /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d limitlessindustry.us -d www.limitlessindustry.us   # free HTTPS
```

**3. Point the domain:** set an `A` record for `limitlessindustry.us` to the
VPS IP (you already have domain access). Wait for DNS to propagate.

**4. Stripe webhook (production):** in the Stripe dashboard →
Developers → Webhooks → add endpoint
`https://limitlessindustry.us/api/webhook`, event
`checkout.session.completed`, and copy its signing secret into
`STRIPE_WEBHOOK_SECRET`, then `pm2 restart limitless`.

That's it — the store is live, off Shopify, on your hardware.
