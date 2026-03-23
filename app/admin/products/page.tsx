import Link from "next/link";

import { logout } from "@/app/actions/auth";
import { createProduct } from "@/app/actions/products";
import styles from "@/app/admin/admin.module.css";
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
  let productsQuery = supabase
    .from("products")
    .select(
      "id, name, sku, barcode, selling_price, cost_price, stock_qty, low_stock_limit, is_active, updated_at",
    )
    .order("updated_at", { ascending: false });

  if (searchQuery) {
    productsQuery = productsQuery.or(
      `name.ilike.%${searchQuery}%,sku.ilike.%${searchQuery}%,barcode.ilike.%${searchQuery}%`,
    );
  }

  const { data: products } = await productsQuery;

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

            <div className={styles.accordionContent}>
              <div className={styles.catalogControls}>
                <form className={styles.searchForm} method="get">
                  <input
                    className={styles.input}
                    defaultValue={searchQuery}
                    name="q"
                    placeholder="Search by name, SKU, or barcode"
                    type="search"
                  />
                  <button className={styles.buttonSecondary} type="submit">
                    Search
                  </button>
                  {searchQuery ? (
                    <Link className={styles.buttonGhost} href="/admin/products">
                      Clear
                    </Link>
                  ) : null}
                </form>
              </div>

              {products && products.length > 0 ? (
                <div className={styles.catalogList}>
                  {products.map((product) => {
                    const lowStock =
                      product.low_stock_limit !== null &&
                      Number(product.stock_qty) <= Number(product.low_stock_limit);

                    return (
                      <article className={styles.catalogItem} key={product.id}>
                        <div className={styles.catalogItemHead}>
                          <div className={styles.nameCell}>
                            <strong>{product.name}</strong>
                            <span>SKU {product.sku}</span>
                            <span>{product.barcode || "No barcode set"}</span>
                          </div>
                          <div className={styles.catalogItemStatus}>
                            {lowStock ? (
                              <span className={styles.pillWarn}>Low stock</span>
                            ) : product.is_active ? (
                              <span className={styles.pill}>Active</span>
                            ) : (
                              <span className={styles.pillMuted}>Inactive</span>
                            )}
                          </div>
                        </div>

                        <div className={styles.catalogMetaGrid}>
                          <div className={styles.catalogMetaBlock}>
                            <span className={styles.cardLabel}>Selling Price</span>
                            <strong>{Number(product.selling_price).toFixed(2)}</strong>
                          </div>
                          <div className={styles.catalogMetaBlock}>
                            <span className={styles.cardLabel}>Cost Price</span>
                            <strong>
                              {product.cost_price === null
                                ? "Not set"
                                : Number(product.cost_price).toFixed(2)}
                            </strong>
                          </div>
                          <div className={styles.catalogMetaBlock}>
                            <span className={styles.cardLabel}>On Hand</span>
                            <strong>{Number(product.stock_qty).toFixed(2)}</strong>
                          </div>
                          <div className={styles.catalogMetaBlock}>
                            <span className={styles.cardLabel}>Low Stock Limit</span>
                            <strong>
                              {product.low_stock_limit === null
                                ? "Not set"
                                : Number(product.low_stock_limit).toFixed(2)}
                            </strong>
                          </div>
                        </div>

                        <div className={styles.catalogItemFoot}>
                          <span className={styles.helperText}>
                            Updated {new Date(product.updated_at).toLocaleDateString()}
                          </span>
                          <Link
                            className={styles.linkAction}
                            href={`/admin/products/${product.id}`}
                          >
                            Edit Product
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.emptyState}>
                  <h3 className={styles.panelTitle}>
                    {searchQuery ? "No matching products" : "No products yet"}
                  </h3>
                  <p>
                    {searchQuery
                      ? "Try a different product name, SKU, or barcode search."
                      : "Add the first product above to establish the catalog before building stock entry and stock amendment workflows."}
                  </p>
                </div>
              )}
            </div>
          </details>
        </section>
      </section>
    </main>
  );
}
