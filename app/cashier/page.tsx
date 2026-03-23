import { logout } from "@/app/actions/auth";
import styles from "@/app/admin/admin.module.css";
import { requireRole } from "@/utils/supabase/auth";

export default async function CashierPage() {
  const profile = await requireRole("cashier");

  return (
    <main className={styles.cashierPage}>
      <section className={styles.cashierShell}>
        <header className={styles.cashierHero}>
          <div>
            <span className={styles.eyebrow}>Cashier Terminal</span>
            <h1>Welcome, {profile.full_name}</h1>
            <p className={styles.metaText}>
              Your cashier login is protected and ready. Next we can build the fast
              sale entry flow, barcode search, cart, and checkout.
            </p>
          </div>

          <form action={logout}>
            <button className={styles.buttonGhost} type="submit">
              Sign out
            </button>
          </form>
        </header>

        <section className={styles.compactStats}>
          <article className={styles.card}>
            <p className={styles.cardLabel}>Station Mode</p>
            <p className={styles.cardValue}>Cashier</p>
            <p className={styles.cardMeta}>Ready for rapid checkout</p>
          </article>
          <article className={styles.card}>
            <p className={styles.cardLabel}>Next Build</p>
            <p className={styles.cardValue}>Sales Flow</p>
            <p className={styles.cardMeta}>Barcode, cart, payment, receipt</p>
          </article>
        </section>
      </section>
    </main>
  );
}
