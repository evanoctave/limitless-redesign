import { promises as fs } from "fs";
import path from "path";

// Lightweight JSON-file order store. No native dependencies, works on any
// host. Swap for a real database later if volume grows.

export interface OrderItem {
  description: string;
  quantity: number;
  amount: number; // cents, line total
}

export interface Order {
  id: string; // stripe session id
  createdAt: string; // ISO
  email: string | null;
  name: string | null;
  total: number; // cents
  currency: string;
  status: string; // "paid"
  items: OrderItem[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function readAll(): Promise<Order[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf8");
    return JSON.parse(raw) as Order[];
  } catch {
    return [];
  }
}

export async function getOrders(): Promise<Order[]> {
  const orders = await readAll();
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function saveOrder(order: Order): Promise<void> {
  const orders = await readAll();
  // de-dupe by id (webhooks can be delivered more than once)
  if (orders.some((o) => o.id === order.id)) return;
  orders.push(order);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf8");
}
