import styles from "../admin.module.css";

export const metadata = { title: "Admin login" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; error?: string }>;
}) {
  const { from, error } = await searchParams;

  return (
    <div className={styles.loginWrap}>
      <form className={styles.loginCard} action="/api/admin/login" method="post">
        <h1 className={styles.loginTitle}>Limitless Industry — Admin</h1>
        {error && <p className={styles.loginError}>Incorrect password.</p>}
        <input type="hidden" name="from" value={from ?? "/admin"} />
        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          autoFocus
          className={styles.loginInput}
          aria-label="Admin password"
        />
        <button type="submit" className="btn btn--full">
          Sign in
        </button>
      </form>
    </div>
  );
}
