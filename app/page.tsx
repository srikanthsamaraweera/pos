import { redirect } from "next/navigation";

import { LoginForm } from "@/app/login-form";
import { getCurrentProfile } from "@/utils/supabase/auth";
import styles from "@/app/page.module.css";

export default async function Home() {
  const profile = await getCurrentProfile();

  if (profile?.role === "admin") {
    redirect("/admin");
  }

  if (profile?.role === "cashier") {
    redirect("/cashier");
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <div>
            <p className={styles.eyebrow}>Retail OS</p>
            <p className={styles.kicker}>Tectonic Interface</p>
            <h1 className={styles.title}>Point-of-sale access machined for speed.</h1>
            <p className={styles.subtitle}>
              A grounded control surface for checkout, stock movement, and store
              operations. Built for fast eyes, gloved hands, and zero hesitation.
            </p>
          </div>

          <div className={styles.metrics}>
            <div className={styles.metricPlate}>
              <span className={styles.metricLabel}>Mode</span>
              <strong className={styles.metricValue}>Dual Role</strong>
            </div>
            <div className={styles.metricPlate}>
              <span className={styles.metricLabel}>Sync</span>
              <strong className={styles.metricValue}>Supabase Live</strong>
            </div>
          </div>

          <div className={styles.featureList}>
            <div className={styles.featureCard}>
              <strong>Admin Control</strong>
              <span>Manage products, team access, settings, pricing, and reporting.</span>
            </div>
            <div className={styles.featureCard}>
              <strong>Cashier Lane</strong>
              <span>Keep transactions moving with a focused interface built for throughput.</span>
            </div>
          </div>
        </div>

        <aside className={styles.panel}>
          <div className={styles.panelHeader}>
            <p className={styles.panelLabel}>Secure Access</p>
            <h2>Authenticate station operator</h2>
            <p className={styles.panelText}>
              Select the operating role, then enter the account credentials assigned
              to this workstation.
            </p>
          </div>
          <LoginForm />
        </aside>
      </section>
    </main>
  );
}
