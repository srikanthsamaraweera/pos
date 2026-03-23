import { logout } from "@/app/actions/auth";
import { requireRole } from "@/utils/supabase/auth";

export default async function CashierPage() {
  const profile = await requireRole("cashier");

  return (
    <main style={{ padding: "3rem", fontFamily: "var(--font-public-sans)" }}>
      <p style={{ color: "#64748b", marginBottom: "0.75rem" }}>Cashier Terminal</p>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>
        Welcome, {profile.full_name}
      </h1>
      <p style={{ color: "#475569", maxWidth: "42rem", marginBottom: "2rem" }}>
        Your cashier login is protected and ready. Next we can build the fast sale
        entry flow, barcode search, cart, and checkout.
      </p>
      <form action={logout}>
        <button
          style={{
            border: 0,
            borderRadius: "999px",
            padding: "0.85rem 1.25rem",
            background: "#0f172a",
            color: "#f8fafc",
            cursor: "pointer",
          }}
          type="submit"
        >
          Sign out
        </button>
      </form>
    </main>
  );
}
