"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { createAdminClient } from "@/utils/supabase/admin";
import { createClient } from "@/utils/supabase/server";

export type LoginState = {
  error: string | null;
};

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const role = formData.get("role");
  const email = formData.get("email");
  const password = formData.get("password");

  if (role !== "admin" && role !== "cashier") {
    return { error: "Select whether you are signing in as admin or cashier." };
  }

  if (typeof email !== "string" || typeof password !== "string") {
    return { error: "Enter your email address and password." };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    return { error: "Invalid email or password." };
  }

  const adminSupabase = createAdminClient();
  const { data: profile, error: profileError } = await adminSupabase
    .from("users")
    .select("role, is_active")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    return { error: "Your user profile was not found in the POS database." };
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    return { error: "This account is inactive. Contact an administrator." };
  }

  if (profile.role !== role) {
    await supabase.auth.signOut();
    return { error: `This account is registered as ${profile.role}, not ${role}.` };
  }

  redirect(role === "admin" ? "/admin" : "/cashier");
}

export async function logout() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  await supabase.auth.signOut();
  redirect("/");
}
