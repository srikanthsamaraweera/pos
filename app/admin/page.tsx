import Link from "next/link";

import { logout } from "@/app/actions/auth";
import styles from "@/app/admin/admin.module.css";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireRole } from "@/utils/supabase/auth";

export default async function AdminPage() {
  const profile = await requireRole("admin");
  const supabase = createAdminClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, stock_qty, low_stock_limit, is_active");

  const productCount = products?.length ?? 0;
  const activeCount = products?.filter((product) => product.is_active).length ?? 0;
  const lowStockCount =
    products?.filter((product) => {
      if (product.low_stock_limit === null) {
        return false;
      }

      return Number(product.stock_qty) <= Number(product.low_stock_limit);
    }).length ?? 0;
  const stockUnits =
    products?.reduce((total, product) => total + Number(product.stock_qty ?? 0), 0) ?? 0;

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <span className={styles.eyebrow}>Admin Station</span>
            <h1>POS Control</h1>
            <p>{profile.full_name}</p>
          </div>

          <nav className={styles.nav}>
            <Link className={styles.navLinkActive} href="/admin">
              Dashboard
            </Link>
            <Link className={styles.navLink} href="/admin/products">
              Products
            </Link>
          </nav>

          <div className={styles.sidebarSection}>
            <p>
              Next inventory surfaces will plug into the same product and stock
              movement backbone.
            </p>
          </div>

          <form action={logout}>
            <button className={styles.buttonGhost} type="submit">
              Sign out
            </button>
          </form>
        </aside>

        <section className={styles.content}>
          <header className={styles.header}>
            <div className={styles.headerText}>
              <span className={styles.eyebrow}>Inventory Base</span>
              <h2>Product master and stock controls start here.</h2>
              <p className={styles.metaText}>
                Build the catalog first, then layer receiving, adjustments, counts,
                and reporting on top of it.
              </p>
            </div>

            <div className={styles.topActions}>
              <Link className={styles.buttonPrimary} href="/admin/products">
                Open Product Module
              </Link>
            </div>
          </header>

          <section className={styles.stats}>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Products</p>
              <p className={styles.cardValue}>{productCount}</p>
              <p className={styles.cardMeta}>Catalog entries</p>
            </article>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Active</p>
              <p className={styles.cardValue}>{activeCount}</p>
              <p className={styles.cardMeta}>Ready to sell</p>
            </article>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Low Stock</p>
              <p className={styles.cardValue}>{lowStockCount}</p>
              <p className={styles.cardMeta}>Need replenishment</p>
            </article>
            <article className={styles.card}>
              <p className={styles.cardLabel}>Units On Hand</p>
              <p className={styles.cardValue}>{stockUnits}</p>
              <p className={styles.cardMeta}>Across the catalog</p>
            </article>
          </section>

          <section>
            <h3 className={styles.sectionTitle}>Inventory Module Roadmap</h3>
            <div className={styles.moduleGrid}>
              <article className={styles.moduleCard}>
                <h3>Product Catalog</h3>
                <p className={styles.helperText}>
                  Create, classify, price, and maintain items with opening stock.
                </p>
                <Link className={styles.linkAction} href="/admin/products">
                  Build now
                </Link>
              </article>
              <article className={styles.moduleCard}>
                <h3>Stock Entry</h3>
                <p className={styles.helperText}>
                  Receive stock against products with movement tracking and notes.
                </p>
                <span className={styles.pillMuted}>Next</span>
              </article>
              <article className={styles.moduleCard}>
                <h3>Amendments & Reports</h3>
                <p className={styles.helperText}>
                  Handle recounts, corrections, damage, low-stock watch, and audit.
                </p>
                <span className={styles.pillMuted}>Planned</span>
              </article>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
