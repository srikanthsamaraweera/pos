"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import styles from "@/app/admin/admin.module.css";

type ProductRecord = {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  selling_price: number;
  cost_price: number | null;
  stock_qty: number;
  low_stock_limit: number | null;
  is_active: boolean;
  updated_at: string;
};

type ProductCatalogResponse = {
  error?: string;
  items: ProductRecord[];
  page: number;
  pageSize: number;
  query: string;
  total: number;
  totalPages: number;
};

type ProductCatalogProps = {
  initialQuery: string;
};

export function ProductCatalog({ initialQuery }: ProductCatalogProps) {
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProductCatalogResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({
      page: String(page),
    });

    if (activeQuery) {
      params.set("q", activeQuery);
    }

    fetch(`/api/admin/products?${params.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const payload = (await response.json()) as ProductCatalogResponse;

        if (!response.ok) {
          throw new Error(payload.error ?? "Could not load products.");
        }

        setError(null);
        setData(payload);
      })
      .catch((fetchError: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          fetchError instanceof Error ? fetchError.message : "Could not load products.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeQuery, page]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPage(1);
    setActiveQuery(query.trim());
  }

  function clearSearch() {
    setLoading(true);
    setError(null);
    setQuery("");
    setActiveQuery("");
    setPage(1);
  }

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.page ?? page;

  return (
    <div className={styles.accordionContent}>
      <div className={styles.catalogControls}>
        <form className={styles.searchForm} onSubmit={submitSearch}>
          <input
            className={styles.input}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, SKU, or barcode"
            type="search"
            value={query}
          />
          <button className={styles.buttonSecondary} type="submit">
            Search
          </button>
          {query || activeQuery ? (
            <button className={styles.buttonGhost} onClick={clearSearch} type="button">
              Clear
            </button>
          ) : null}
        </form>

        <div className={styles.catalogMetaBar}>
          <span className={styles.helperText}>
            {loading ? "Loading products..." : `${total} matching products`}
          </span>
          <span className={styles.helperText}>50 records per page</span>
        </div>
      </div>

      {error ? <p className={styles.errorMessage}>{error}</p> : null}

      {!error && (
        <>
          <div className={styles.catalogTableWrap}>
            <table className={styles.catalogTable}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU / Barcode</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {loading && items.length === 0 ? (
                  <tr>
                    <td className={styles.catalogTableEmpty} colSpan={6}>
                      Loading product catalogue...
                    </td>
                  </tr>
                ) : null}

                {!loading && items.length === 0 ? (
                  <tr>
                    <td className={styles.catalogTableEmpty} colSpan={6}>
                      {activeQuery
                        ? "No products match this search."
                        : "No products found yet."}
                    </td>
                  </tr>
                ) : null}

                {items.map((product) => {
                  const lowStock =
                    product.low_stock_limit !== null &&
                    Number(product.stock_qty) <= Number(product.low_stock_limit);

                  return (
                    <tr key={product.id}>
                      <td data-label="Product">
                        <div className={styles.nameCell}>
                          <strong>{product.name}</strong>
                          <span>
                            Updated {new Date(product.updated_at).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td data-label="SKU / Barcode">
                        <div className={styles.nameCell}>
                          <span>SKU {product.sku}</span>
                          <span>{product.barcode || "No barcode set"}</span>
                        </div>
                      </td>
                      <td data-label="Price">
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
                      <td data-label="Stock">
                        <div className={styles.nameCell}>
                          <strong>{Number(product.stock_qty).toFixed(2)}</strong>
                          <span>
                            Limit{" "}
                            {product.low_stock_limit === null
                              ? "Not set"
                              : Number(product.low_stock_limit).toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td data-label="Status">
                        {lowStock ? (
                          <span className={styles.pillWarn}>Low stock</span>
                        ) : product.is_active ? (
                          <span className={styles.pill}>Active</span>
                        ) : (
                          <span className={styles.pillMuted}>Inactive</span>
                        )}
                      </td>
                      <td data-label="Action">
                        <div className={styles.actionsCell}>
                          <Link className={styles.linkAction} href={`/admin/products/${product.id}`}>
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

          <div className={styles.paginationBar}>
            <span className={styles.helperText}>
              Page {currentPage} of {totalPages}
            </span>
            <div className={styles.paginationActions}>
              <button
                className={styles.buttonGhost}
                disabled={currentPage <= 1 || loading}
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setPage((previous) => Math.max(1, previous - 1));
                }}
                type="button"
              >
                Previous
              </button>
              <button
                className={styles.buttonSecondary}
                disabled={currentPage >= totalPages || loading}
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setPage((previous) => previous + 1);
                }}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
