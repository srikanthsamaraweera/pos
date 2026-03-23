# POS Project Setup Guide

This document explains how to set up the project locally, which environment variables are required, and the current database schema used by the app.

## Stack

- Next.js 16.2.1
- React 19
- TypeScript
- Supabase
- `@supabase/supabase-js`
- `@supabase/ssr`

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root.

3. Add the required environment variables listed below.

4. Start the development server:

```bash
npm run dev
```

5. Optional validation commands:

```bash
npm run lint
npm run build
```

## Required `.env.local` Variables

The app currently expects these variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=
ANON_KEY=
SERVICE_ROLE=
```

### Variable Details

#### `NEXT_PUBLIC_SUPABASE_URL`
- Required: Yes
- Used by:
  - browser Supabase client
  - server Supabase client
  - admin server-side Supabase client
- Example:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
```

#### `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- Required: Yes
- Used by:
  - browser/client auth
  - server auth session handling
  - SSR login flow
- This is the publishable key used by the application runtime.

#### `ANON_KEY`
- Required: Currently not required by app code
- Purpose:
  - useful for manual testing
  - useful for scripts or future tooling
- You may keep it for operational convenience, but the current app does not read it directly.

#### `SERVICE_ROLE`
- Required: Yes
- Used by:
  - admin-only server-side access
  - product module create/edit operations
  - profile lookup that must not depend on client RLS visibility
  - schema/documentation inspection
- Important:
  - this key must never be exposed to the browser
  - only server-side code should use it

## Important Setup Notes

### 1. Supabase Auth and `users` table must match

The login flow expects:

- a user to exist in Supabase Auth
- a matching row to exist in `public.users`
- the `public.users.id` value to match the Supabase Auth user id exactly

The login flow also checks:

- `role` is either `admin` or `cashier`
- `is_active = true`

### 2. Product and stock model

The project is built around this rule:

- products are created first in `products`
- stock changes are tracked separately through `stock_movements`

This keeps the system audit-friendly and supports future features like:

- stock entry
- stock amendments
- stock counts
- low stock reporting
- sales-based stock reduction

### 3. Opening stock behavior

In the admin product module:

- creating a product can optionally include opening stock
- opening stock writes both:
  - `products.stock_qty`
  - a `stock_movements` row with type `opening_stock`

### 4. RLS and server-side access

Some parts of the app intentionally use the service role on the server because profile/product administration should not fail due to client-facing RLS restrictions.

Files that use server-only admin access include:

- [utils/supabase/admin.ts](/d:/development%202026/pos/utils/supabase/admin.ts)
- [utils/supabase/auth.ts](/d:/development%202026/pos/utils/supabase/auth.ts)
- [app/actions/auth.ts](/d:/development%202026/pos/app/actions/auth.ts)
- [app/actions/products.ts](/d:/development%202026/pos/app/actions/products.ts)

## Useful NPM Scripts

From [package.json](/d:/development%202026/pos/package.json):

- `npm run dev` - start local dev server
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - run ESLint

## Current App Areas

- `/` - login screen
- `/admin` - admin dashboard shell
- `/admin/products` - product module
- `/admin/products/[id]` - product edit screen
- `/cashier` - cashier landing screen

## Database Schema

The following tables are currently available in the public schema.

---

## `settings`

Purpose: store-level POS configuration.

Required columns:
- `id`
- `store_name`
- `updated_at`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `store_name` | `varchar(200)` | Store/business name |
| `store_address` | `text` | Optional |
| `store_phone` | `varchar(50)` | Optional |
| `invoice_prefix` | `varchar(20)` | Default `INV` |
| `currency_code` | `varchar(10)` | Default `LKR` |
| `updated_at` | `timestamptz` | Default `now()` |

---

## `products`

Purpose: product master/catalog.

Required columns:
- `id`
- `name`
- `sku`
- `selling_price`
- `stock_qty`
- `is_active`
- `created_at`
- `updated_at`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `name` | `varchar(200)` | Product name |
| `sku` | `varchar(100)` | Internal stock code |
| `barcode` | `varchar(100)` | Optional barcode |
| `selling_price` | `numeric` | Selling price |
| `cost_price` | `numeric` | Optional cost price |
| `stock_qty` | `numeric` | Current quantity on hand |
| `low_stock_limit` | `numeric` | Optional threshold |
| `is_active` | `boolean` | Default `true` |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

---

## `sale_items`

Purpose: line items attached to a sale.

Required columns:
- `id`
- `sale_id`
- `product_id`
- `qty`
- `unit_price`
- `line_total`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `sale_id` | `uuid` | FK to `sales.id` |
| `product_id` | `uuid` | FK to `products.id` |
| `qty` | `numeric` | Quantity sold |
| `unit_price` | `numeric` | Price per unit |
| `line_total` | `numeric` | Extended total |

---

## `sales`

Purpose: sales header/transaction record.

Required columns:
- `id`
- `invoice_no`
- `sale_date`
- `cashier_id`
- `subtotal`
- `discount`
- `total`
- `payment_method`
- `created_at`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `invoice_no` | `varchar(50)` | Invoice/bill number |
| `sale_date` | `timestamptz` | Default `now()` |
| `cashier_id` | `uuid` | FK to `users.id` |
| `subtotal` | `numeric` | Default `0` |
| `discount` | `numeric` | Default `0` |
| `total` | `numeric` | Default `0` |
| `payment_method` | `varchar(20)` | Cash/card/etc. |
| `customer_name` | `varchar(150)` | Optional |
| `customer_nic` | `varchar(50)` | Optional |
| `customer_address` | `text` | Optional |
| `notes` | `text` | Optional |
| `created_at` | `timestamptz` | Default `now()` |

---

## `stock_movements`

Purpose: audit log of stock increases and decreases.

Required columns:
- `id`
- `product_id`
- `type`
- `qty_change`
- `created_at`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `product_id` | `uuid` | FK to `products.id` |
| `type` | `varchar(30)` | Movement type such as `opening_stock`, `stock_in`, `sale`, `adjustment` |
| `qty_change` | `numeric` | Positive or negative stock change |
| `reference_id` | `uuid` | Optional related record id |
| `note` | `text` | Optional note |
| `created_by` | `uuid` | FK to `users.id` |
| `created_at` | `timestamptz` | Default `now()` |

---

## `users`

Purpose: POS application users linked to Supabase Auth identities.

Required columns:
- `id`
- `full_name`
- `email`
- `role`
- `is_active`
- `created_at`
- `updated_at`

Columns:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | Primary key, must match Supabase Auth user id |
| `full_name` | `varchar(150)` | User display name |
| `email` | `varchar(150)` | Login email |
| `role` | `varchar(20)` | Expected values currently `admin` or `cashier` |
| `is_active` | `boolean` | Default `true` |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

## Current Table Relationships

- `users.id` -> referenced by `sales.cashier_id`
- `users.id` -> referenced by `stock_movements.created_by`
- `products.id` -> referenced by `sale_items.product_id`
- `products.id` -> referenced by `stock_movements.product_id`
- `sales.id` -> referenced by `sale_items.sale_id`

## Suggested Future Tables

These are not yet implemented, but likely needed for the inventory module:

- `stock_counts`
- `stock_count_items`
- `suppliers`
- `purchase_orders`
- `purchase_order_items`
- `stock_adjustment_reasons` or a controlled reason model

## Security Reminder

Do not commit `.env.local`.

The repo already ignores it via [.gitignore](/d:/development%202026/pos/.gitignore).
