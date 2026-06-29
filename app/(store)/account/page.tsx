import type { Metadata } from "next";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <div className="page-width section" style={{ textAlign: "center", maxWidth: 480 }}>
      <h1 style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}>Account</h1>
      <p style={{ opacity: 0.7 }}>
        Customer accounts are coming soon. Orders are confirmed by email at checkout.
      </p>
    </div>
  );
}
