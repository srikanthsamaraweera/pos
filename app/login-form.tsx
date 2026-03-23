"use client";

import { useActionState, useState } from "react";

import { login, type LoginState } from "@/app/actions/auth";
import styles from "@/app/page.module.css";

const initialState: LoginState = {
  error: null,
};

export function LoginForm() {
  const [role, setRole] = useState<"admin" | "cashier">("cashier");
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form className={styles.form} action={formAction}>
      <div className={styles.rolePicker} aria-label="Choose sign-in role">
        <button
          className={role === "cashier" ? styles.roleButtonActive : styles.roleButton}
          onClick={() => setRole("cashier")}
          type="button"
        >
          Cashier
        </button>
        <button
          className={role === "admin" ? styles.roleButtonActive : styles.roleButton}
          onClick={() => setRole("admin")}
          type="button"
        >
          Admin
        </button>
      </div>

      <input name="role" type="hidden" value={role} />

      <label className={styles.field}>
        <span>Email</span>
        <input
          autoComplete="email"
          className={styles.input}
          name="email"
          placeholder="you@company.com"
          required
          type="email"
        />
      </label>

      <label className={styles.field}>
        <span>Password</span>
        <input
          autoComplete="current-password"
          className={styles.input}
          name="password"
          placeholder="Enter your password"
          required
          type="password"
        />
      </label>

      {state.error ? <p className={styles.error}>{state.error}</p> : null}

      <button className={styles.submitButton} disabled={pending} type="submit">
        {pending ? "Signing in..." : `Sign in as ${role}`}
      </button>
    </form>
  );
}
