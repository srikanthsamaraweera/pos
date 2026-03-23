import Link from "next/link";
import { notFound } from "next/navigation";

import { logout } from "@/app/actions/auth";
import { updateProduct } from "@/app/actions/products";
import styles from "@/app/admin/admin.module.css";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireRole } from "@/utils/supabase/auth";

type ProductEditPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{
    error?: string;
    status?: string;
  }>;
};

export default async function ProductEditPage({
  params,
  searchParams,
}: ProductEditPageProps) {
  const profile = await requireRole("admin");
  const routeParams = await params;
  const query = (await searchParams) ?? {};
  const supabase = createAdminClient();
  const { data: product } = await supabase
    .from("products")
    .select(
      "id, name, sku, barcode, selling_price, cost_price, stock_qty, low_stock_limit, is_active, updated_at",
    )
    .eq("id", routeParams.id)
    .maybeSingle();

  if (!product) {
    notFound();
  }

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
            <Link className={styles.navLink} href="/admin">
              Dashboard
            </Link>
            <Link className={styles.navLinkActive} href="/admin/products">
              Products
            </Link>
          </nav>

          <div className={styles.sidebarSection}>
            <p>
              Quantity on hand is shown here for context, but later stock screens
              will own receiving and quantity changes.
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
              <span className={styles.eyebrow}>Product Detail</span>
              <h2>{product.name}</h2>
              <p className={styles.metaText}>
                Update master data here. Stock quantity stays read-only until we add
                receiving and adjustment screens.
              </p>
            </div>

            <div className={styles.topActions}>
              <Link className={styles.buttonSecondary} href="/admin/products">
                Back to Catalog
              </Link>
            </div>
          </header>

          {query.status === "updated" ? (
            <p className={styles.statusMessage}>Product updated successfully.</p>
          ) : null}
          {query.error ? <p className={styles.errorMessage}>{query.error}</p> : null}

          <section className={styles.grid}>
            <div className={styles.formPanel}>
              <h3 className={styles.panelTitle}>Edit Product</h3>
              <form action={updateProduct} className={styles.form}>
                <input name="product_id" type="hidden" value={product.id} />

                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    Product Name
                    <input
                      className={styles.input}
                      defaultValue={product.name}
                      name="name"
                      required
                      type="text"
                    />
                  </label>

                  <label className={styles.field}>
                    SKU
                    <input
                      className={styles.input}
                      defaultValue={product.sku}
                      name="sku"
                      required
                      type="text"
                    />
                  </label>

                  <label className={styles.field}>
                    Barcode
                    <input
                      className={styles.input}
                      defaultValue={product.barcode ?? ""}
                      name="barcode"
                      type="text"
                    />
                  </label>

                  <label className={styles.field}>
                    Selling Price
                    <input
                      className={styles.input}
                      defaultValue={Number(product.selling_price)}
                      inputMode="decimal"
                      min="0"
                      name="selling_price"
                      required
                      step="0.01"
                      type="number"
                    />
                  </label>

                  <label className={styles.field}>
                    Cost Price
                    <input
                      className={styles.input}
                      defaultValue={
                        product.cost_price === null ? "" : Number(product.cost_price)
                      }
                      inputMode="decimal"
                      min="0"
                      name="cost_price"
                      step="0.01"
                      type="number"
                    />
                  </label>

                  <label className={styles.field}>
                    Low Stock Limit
                    <input
                      className={styles.input}
                      defaultValue={
                        product.low_stock_limit === null
                          ? ""
                          : Number(product.low_stock_limit)
                      }
                      inputMode="decimal"
                      min="0"
                      name="low_stock_limit"
                      step="0.01"
                      type="number"
                    />
                  </label>
                </div>

                <label className={styles.checkboxRow}>
                  <input
                    className={styles.checkbox}
                    defaultChecked={product.is_active}
                    name="is_active"
                    type="checkbox"
                  />
                  Active and sellable
                </label>

                <button className={styles.buttonPrimary} type="submit">
                  Save Product
                </button>
              </form>
            </div>

            <div className={styles.tablePanel}>
              <h3 className={styles.panelTitle}>Stock Context</h3>
              <section className={styles.stats}>
                <article className={styles.card}>
                  <p className={styles.cardLabel}>On Hand</p>
                  <p className={styles.cardValue}>{Number(product.stock_qty).toFixed(2)}</p>
                  <p className={styles.cardMeta}>Current quantity</p>
                </article>
                <article className={styles.card}>
                  <p className={styles.cardLabel}>Low Stock Limit</p>
                  <p className={styles.cardValue}>
                    {product.low_stock_limit === null
                      ? "N/A"
                      : Number(product.low_stock_limit).toFixed(2)}
                  </p>
                  <p className={styles.cardMeta}>Reorder threshold</p>
                </article>
              </section>

              <div className={styles.moduleCard}>
                <h3>Next Screen</h3>
                <p className={styles.helperText}>
                  The next inventory step is a stock entry screen that creates
                  `stock_movements` and updates quantity on hand without editing the
                  product master directly.
                </p>
              </div>
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
