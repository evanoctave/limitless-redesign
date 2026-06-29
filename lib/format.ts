// Format integer cents as USD, e.g. 9800 -> "$98.00 USD"
// (matches the live store, which shows the currency suffix).
export function formatMoney(cents: number): string {
  const amount = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
  return `${amount} USD`;
}
