import Link from "next/link";

import { logout } from "@/app/actions/auth";
import { createProduct } from "@/app/actions/products";
import styles from "@/app/admin/admin.module.css";
import { ProductCatalog } from "@/app/admin/products/ProductCatalog";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireRole } from "@/utils/supabase/auth";

type ProductsPageProps = {
  searchParams?: Promise<{
    error?: string;
    q?: string;
    status?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await requireRole("admin");
  const params = (await searchParams) ?? {};
  const searchQuery = params.q?.trim() ?? "";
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
      <section className={styles.content}>
        <header className={styles.catalogHeader}>
          <div className={styles.headerText}>
            <span className={styles.eyebrow}>Product Catalogue</span>
            <h2>Maintain products in a single continuous inventory flow.</h2>
            <p className={styles.metaText}>
              Search the catalog, add new items, and review stock context from one
              full-width workspace.
            </p>
          </div>

          <div className={styles.catalogHeaderActions}>
            <Link className={styles.buttonSecondary} href="/admin">
              Back to Dashboard
            </Link>
            <form action={logout}>
              <button className={styles.buttonGhost} type="submit">
                Sign out
              </button>
            </form>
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
            <p className={styles.cardMeta}>Available to sell</p>
          </article>
          <article className={styles.card}>
            <p className={styles.cardLabel}>Low Stock</p>
            <p className={styles.cardValue}>{lowStockCount}</p>
            <p className={styles.cardMeta}>At or below threshold</p>
          </article>
          <article className={styles.card}>
            <p className={styles.cardLabel}>Units On Hand</p>
            <p className={styles.cardValue}>{stockUnits}</p>
            <p className={styles.cardMeta}>Current summed stock</p>
          </article>
        </section>

        {params.status === "created" ? (
          <p className={styles.statusMessage}>Product created successfully.</p>
        ) : null}
        {params.error ? <p className={styles.errorMessage}>{params.error}</p> : null}

        <section className={styles.catalogStack}>
          <details className={styles.accordion} open={!searchQuery}>
            <summary className={styles.accordionSummary}>
              <div>
                <h3 className={styles.panelTitle}>New Product</h3>
                <p className={styles.helperText}>
                  Capture core item data and optionally post opening stock as the
                  first stock movement.
                </p>
              </div>
              <span aria-hidden="true" className={styles.accordionHint} />
            </summary>

            <div className={styles.accordionContent}>
              <form action={createProduct} className={`${styles.form} ${styles.compactForm}`}>
                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    Product Name
                    <input className={styles.input} name="name" required type="text" />
                  </label>

                  <label className={styles.field}>
                    SKU
                    <input className={styles.input} name="sku" required type="text" />
                  </label>

                  <label className={styles.field}>
                    Barcode
                    <input className={styles.input} name="barcode" type="text" />
                  </label>

                  <label className={styles.field}>
                    Selling Price
                    <input
                      className={styles.input}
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
                      inputMode="decimal"
                      min="0"
                      name="low_stock_limit"
                      step="0.01"
                      type="number"
                    />
                  </label>

                  <label className={styles.fieldFull}>
                    Opening Stock
                    <input
                      className={styles.input}
                      inputMode="decimal"
                      min="0"
                      name="opening_stock"
                      step="0.01"
                      type="number"
                    />
                  </label>
                </div>

                <label className={styles.checkboxRow}>
                  <input
                    className={styles.checkbox}
                    defaultChecked
                    name="is_active"
                    type="checkbox"
                  />
                  Active and sellable
                </label>

                <button className={styles.buttonPrimary} type="submit">
                  Create Product
                </button>
              </form>
            </div>
          </details>

          <details className={styles.accordion} open>
            <summary className={styles.accordionSummary}>
              <div>
                <h3 className={styles.panelTitle}>Catalog</h3>
                <p className={styles.tableNote}>
                  Search by product name, SKU, or barcode. Future stock changes should
                  flow through dedicated stock screens.
                </p>
              </div>
              <span aria-hidden="true" className={styles.accordionHint} />
            </summary>

            <ProductCatalog initialQuery={searchQuery} />
          </details>
        </section>
      </section>
    </main>
  );
}
