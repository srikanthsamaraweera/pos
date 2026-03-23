"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/utils/supabase/auth";
import { createAdminClient } from "@/utils/supabase/admin";

function parseDecimal(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parseBoolean(value: FormDataEntryValue | null) {
  return value === "on" || value === "true";
}

function redirectWithError(basePath: string, message: string) {
  const params = new URLSearchParams({ error: message });
  redirect(`${basePath}?${params.toString()}`);
}

function getRequiredText(
  value: FormDataEntryValue | null,
  basePath: string,
  message: string,
) {
  if (typeof value !== "string" || !value.trim()) {
    redirectWithError(basePath, message);
  }

  return typeof value === "string" ? value.trim() : "";
}

export async function createProduct(formData: FormData) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  const name = formData.get("name");
  const sku = formData.get("sku");
  const barcode = formData.get("barcode");
  const sellingPrice = parseDecimal(formData.get("selling_price"));
  const costPrice = parseDecimal(formData.get("cost_price"));
  const lowStockLimit = parseDecimal(formData.get("low_stock_limit"));
  const openingStock = parseDecimal(formData.get("opening_stock"));
  const isActive = parseBoolean(formData.get("is_active"));

  const normalizedName = getRequiredText(
    name,
    "/admin/products",
    "Product name is required.",
  );
  const normalizedSku = getRequiredText(sku, "/admin/products", "SKU is required.");

  if (Number.isNaN(sellingPrice) || sellingPrice === null || sellingPrice < 0) {
    redirectWithError("/admin/products", "Selling price must be a valid number.");
  }

  if (Number.isNaN(costPrice) || (costPrice !== null && costPrice < 0)) {
    redirectWithError("/admin/products", "Cost price must be a valid number.");
  }

  if (Number.isNaN(lowStockLimit) || (lowStockLimit !== null && lowStockLimit < 0)) {
    redirectWithError("/admin/products", "Low stock limit must be zero or greater.");
  }

  if (Number.isNaN(openingStock) || (openingStock !== null && openingStock < 0)) {
    redirectWithError("/admin/products", "Opening stock must be zero or greater.");
  }

  const stockQty = openingStock ?? 0;
  const adminSupabase = createAdminClient();
  const { data: insertedProduct, error: insertError } = await adminSupabase
    .from("products")
    .insert({
      name: normalizedName,
      sku: normalizedSku,
      barcode: typeof barcode === "string" && barcode.trim() ? barcode.trim() : null,
      selling_price: sellingPrice,
      cost_price: costPrice,
      stock_qty: stockQty,
      low_stock_limit: lowStockLimit,
      is_active: isActive,
    })
    .select("id")
    .single();

  if (insertError || !insertedProduct) {
    redirectWithError("/admin/products", insertError?.message ?? "Could not create product.");
  }

  const createdProductId = insertedProduct?.id ?? "";

  if (stockQty > 0) {
    const { error: movementError } = await adminSupabase.from("stock_movements").insert({
      product_id: createdProductId,
      type: "opening_stock",
      qty_change: stockQty,
      note: "Opening stock added during product setup",
      created_by: profile.id,
    });

    if (movementError) {
      redirectWithError(
        "/admin/products",
        movementError.message ?? "Product was created but opening stock could not be recorded.",
      );
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  redirect("/admin/products?status=created");
}

export async function updateProduct(formData: FormData) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  const productId = formData.get("product_id");
  const name = formData.get("name");
  const sku = formData.get("sku");
  const barcode = formData.get("barcode");
  const sellingPrice = parseDecimal(formData.get("selling_price"));
  const costPrice = parseDecimal(formData.get("cost_price"));
  const lowStockLimit = parseDecimal(formData.get("low_stock_limit"));
  const isActive = parseBoolean(formData.get("is_active"));

  if (typeof productId !== "string" || !productId) {
    redirectWithError("/admin/products", "Product ID is missing.");
  }

  const normalizedName = getRequiredText(
    name,
    `/admin/products/${productId}`,
    "Product name is required.",
  );
  const normalizedSku = getRequiredText(
    sku,
    `/admin/products/${productId}`,
    "SKU is required.",
  );

  if (Number.isNaN(sellingPrice) || sellingPrice === null || sellingPrice < 0) {
    redirectWithError(`/admin/products/${productId}`, "Selling price must be a valid number.");
  }

  if (Number.isNaN(costPrice) || (costPrice !== null && costPrice < 0)) {
    redirectWithError(`/admin/products/${productId}`, "Cost price must be a valid number.");
  }

  if (Number.isNaN(lowStockLimit) || (lowStockLimit !== null && lowStockLimit < 0)) {
    redirectWithError(`/admin/products/${productId}`, "Low stock limit must be zero or greater.");
  }

  const adminSupabase = createAdminClient();
  const { error: updateError } = await adminSupabase
    .from("products")
    .update({
      name: normalizedName,
      sku: normalizedSku,
      barcode: typeof barcode === "string" && barcode.trim() ? barcode.trim() : null,
      selling_price: sellingPrice,
      cost_price: costPrice,
      low_stock_limit: lowStockLimit,
      is_active: isActive,
    })
    .eq("id", productId);

  if (updateError) {
    redirectWithError(
      `/admin/products/${productId}`,
      updateError.message ?? "Could not update product.",
    );
  }

  revalidatePath("/admin");
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  redirect(`/admin/products/${productId}?status=updated`);
}
