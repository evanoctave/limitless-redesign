import Link from "next/link";
import { PAYMENT_SVGS } from "@/lib/paymentSvgs";
import styles from "./Footer.module.css";

const POLICIES = [
  { label: "Refund policy", href: "/policies/refund-policy" },
  { label: "Privacy policy", href: "/policies/privacy-policy" },
  { label: "Terms of service", href: "/policies/terms-of-service" },
  { label: "Shipping policy", href: "/policies/shipping-policy" },
];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="page-width">
        {/* Email signup */}
        <form className={styles.signup} action="/api/subscribe" method="post">
          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            className={styles.input}
            aria-label="Email"
          />
          <button type="submit" className={styles.submit} aria-label="Subscribe">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <line x1="4" y1="12" x2="19" y2="12" />
              <polyline points="13 6 19 12 13 18" />
            </svg>
          </button>
        </form>

        {/* Social */}
        <div className={styles.social}>
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
            </svg>
          </a>
        </div>

        <hr className={styles.divider} />

        {/* Payment methods */}
        <div className={styles.payments} aria-label="Payment methods">
          {PAYMENT_SVGS.map((p) => (
            <span
              key={p.name}
              className={styles.payIcon}
              title={p.name}
              dangerouslySetInnerHTML={{ __html: p.svg }}
            />
          ))}
        </div>

        {/* Copyright + policies */}
        <div className={styles.legal}>
          <span>© {new Date().getFullYear()}, Limitless Industry</span>
          {POLICIES.map((p) => (
            <span key={p.href}>
              {" · "}
              <Link href={p.href}>{p.label}</Link>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
