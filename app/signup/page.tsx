"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { AuthShell } from "@/components/auth-shell";

export default function SignupPage() {
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setMessage(null);
    if (form.get("password") !== form.get("confirmPassword")) return setMessage({ kind: "error", text: "Passwords do not match." });
    setBusy(true);
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { error } = await supabase.auth.signUp({
      email: String(form.get("email")).trim(),
      password: String(form.get("password")),
      options: { data: { full_name: String(form.get("fullName")).trim(), phone: String(form.get("phone")).trim() } },
    });
    setBusy(false);
    if (error) return setMessage({ kind: "error", text: error.message });
    formElement.reset();
    setMessage({ kind: "success", text: "Account created. Check your email to confirm it, then sign in." });
  }

  return (
    <AuthShell>
      <h1 className="text-3xl font-bold">Create worker account</h1>
      <p className="mt-2 text-slate-500">New accounts start as workers. An administrator can change your role later.</p>
      <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
        <label className="field-label sm:col-span-2">Full name<input required name="fullName" autoComplete="name" placeholder="Ramesh Kumar" className="field" /></label>
        <label className="field-label">Phone<input name="phone" type="tel" autoComplete="tel" placeholder="98xxxxxxxx" className="field" /></label>
        <label className="field-label">Email<input required name="email" type="email" autoComplete="email" placeholder="you@email.com" className="field" /></label>
        <label className="field-label">Password<input required name="password" minLength={6} type="password" autoComplete="new-password" className="field" /></label>
        <label className="field-label">Confirm password<input required name="confirmPassword" minLength={6} type="password" autoComplete="new-password" className="field" /></label>
        {message && <p role="status" className={`rounded-lg border p-3 text-sm sm:col-span-2 ${message.kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>{message.text}</p>}
        <button disabled={busy} className="btn-primary py-3 sm:col-span-2">{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600">Already have an account? <Link className="font-semibold text-amber-700 hover:text-amber-600" href="/login">Sign in</Link></p>
    </AuthShell>
  );
}
