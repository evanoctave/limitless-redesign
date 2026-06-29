import Link from "next/link";
import { PRODUCTS } from "@/lib/catalog";
import { getOrders } from "@/lib/orders";
import { formatMoney } from "@/lib/format";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic"; // always read latest orders

export default async function AdminDashboard() {
  const orders = await getOrders();
  const revenue = orders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className={styles.dashboard}>
      <header className={styles.topbar}>
        <h1 className={styles.brand}>Limitless Industry — Admin</h1>
        <div className={styles.topActions}>
          <Link href="/" className={styles.topLink}>
            View store ↗
          </Link>
          <form action="/api/admin/logout" method="post">
            <button className={styles.logout} type="submit">
              Log out
            </button>
          </form>
        </div>
      </header>

      {/* Stats */}
      <section className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{orders.length}</span>
          <span className={styles.statLabel}>Orders</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{formatMoney(revenue)}</span>
          <span className={styles.statLabel}>Revenue (paid)</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{PRODUCTS.length}</span>
          <span className={styles.statLabel}>Products</span>
        </div>
      </section>

      {/* Orders */}
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Orders</h2>
        {orders.length === 0 ? (
          <p className={styles.muted}>
            No orders yet. Paid orders appear here once Stripe + the webhook are
            live.
          </p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{new Date(o.createdAt).toLocaleString()}</td>
                  <td>
                    {o.name ?? "—"}
                    <br />
                    <span className={styles.muted}>{o.email ?? ""}</span>
                  </td>
                  <td>
                    {o.items.map((it, i) => (
                      <div key={i}>
                        {it.quantity}× {it.description}
                      </div>
                    ))}
                  </td>
                  <td>{formatMoney(o.total)}</td>
                  <td>
                    <span className={styles.statusPaid}>{o.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* Inventory */}
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Inventory</h2>
        <p className={styles.muted}>
          Products and stock are defined in{" "}
          <code>lib/catalog.ts</code>. (Editable admin for products is the next
          milestone — for now edit the catalog and redeploy.)
        </p>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Variants</th>
              <th>In stock</th>
            </tr>
          </thead>
          <tbody>
            {PRODUCTS.map((p) => {
              const inStock = p.variants.filter((v) => v.available).length;
              return (
                <tr key={p.handle}>
                  <td>{p.title}</td>
                  <td>{formatMoney(p.price)}</td>
                  <td>{p.variants.length}</td>
                  <td>
                    {inStock === 0 ? (
                      <span className={styles.statusSold}>Sold out</span>
                    ) : (
                      `${inStock} / ${p.variants.length}`
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
