import Link from "next/link";

import { logout } from "@/app/actions/auth";
import { createProduct } from "@/app/actions/products";
import styles from "@/app/admin/admin.module.css";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireRole } from "@/utils/supabase/auth";

type ProductsPageProps = {
  searchParams?: Promise<{
    error?: string;
    status?: string;
  }>;
};

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const profile = await requireRole("admin");
  const params = (await searchParams) ?? {};
  const supabase = createAdminClient();
  const { data: products } = await supabase
    .from("products")
    .select(
      "id, name, sku, barcode, selling_price, cost_price, stock_qty, low_stock_limit, is_active, updated_at",
    )
    .order("updated_at", { ascending: false });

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
            <Link className={styles.navLink} href="/admin">
              Dashboard
            </Link>
            <Link className={styles.navLinkActive} href="/admin/products">
              Products
            </Link>
          </nav>

          <div className={styles.sidebarSection}>
            <p>
              Create products here, then we can add stock receiving and adjustment
              workflows on top of these records.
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
              <span className={styles.eyebrow}>Product Module</span>
              <h2>Maintain the sellable catalog and opening stock.</h2>
              <p className={styles.metaText}>
                Products live independently from stock movements. Use opening stock on
                create only for initial setup, then handle future quantity changes
                through stock entry and amendments.
              </p>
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

          <section className={styles.grid}>
            <div className={styles.formPanel}>
              <h3 className={styles.panelTitle}>New Product</h3>
              <p className={styles.helperText}>
                Capture core item data and optionally post opening stock as the first
                stock movement.
              </p>

              <form action={createProduct} className={styles.form}>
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

            <div className={styles.tablePanel}>
              <h3 className={styles.panelTitle}>Catalog</h3>
              <p className={styles.tableNote}>
                Edit pricing, barcode, limits, and active status. Future stock changes
                should flow through dedicated stock screens.
              </p>

              {products && products.length > 0 ? (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Pricing</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => {
                        const lowStock =
                          product.low_stock_limit !== null &&
                          Number(product.stock_qty) <= Number(product.low_stock_limit);

                        return (
                          <tr key={product.id}>
                            <td>
                              <div className={styles.nameCell}>
                                <strong>{product.name}</strong>
                                <span>SKU {product.sku}</span>
                                <span>{product.barcode || "No barcode set"}</span>
                              </div>
                            </td>
                            <td>
                              <div className={styles.nameCell}>
                                <span>Selling {Number(product.selling_price).toFixed(2)}</span>
                                <span>
                                  Cost{" "}
                                  {product.cost_price === null
                                    ? "Not set"
                                    : Number(product.cost_price).toFixed(2)}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className={styles.nameCell}>
                                <strong>{Number(product.stock_qty).toFixed(2)}</strong>
                                <span>
                                  Low stock limit{" "}
                                  {product.low_stock_limit === null
                                    ? "Not set"
                                    : Number(product.low_stock_limit).toFixed(2)}
                                </span>
                              </div>
                            </td>
                            <td>
                              {lowStock ? (
                                <span className={styles.pillWarn}>Low stock</span>
                              ) : product.is_active ? (
                                <span className={styles.pill}>Active</span>
                              ) : (
                                <span className={styles.pillMuted}>Inactive</span>
                              )}
                            </td>
                            <td>
                              <div className={styles.actionsCell}>
                                <Link
                                  className={styles.linkAction}
                                  href={`/admin/products/${product.id}`}
                                >
                                  Edit
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <h3 className={styles.panelTitle}>No products yet</h3>
                  <p>
                    Add the first product on the left to establish the catalog before
                    building stock entry and stock amendment workflows.
                  </p>
                </div>
              )}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
