"use client";

import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { AuthShell } from "@/components/auth-shell";
import { dashboardFor, Role } from "@/lib/roles";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError || !data.user) {
      setError(signInError?.message === "Invalid login credentials" ? "Email or password is incorrect." : signInError?.message ?? "Could not sign in.");
      setIsSubmitting(false);
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role, is_active").eq("id", data.user.id).single();
    // Keep the button disabled while navigating so it cannot be submitted twice.
    router.replace(profile?.is_active ? dashboardFor(profile.role as Role) : "/unauthorized");
    router.refresh();
  }

  return (
    <AuthShell>
      <h1 className="text-3xl font-bold">Welcome back</h1>
      <p className="mt-2 text-slate-500">Sign in to open your BuildTrack dashboard.</p>
      <form onSubmit={signIn} className="mt-8 space-y-5">
        <label className="field-label">Email
          <input required type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(event) => setEmail(event.target.value)} className="field" />
        </label>
        <label className="field-label">Password
          <span className="relative block">
            <input required type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" value={password} onChange={(event) => setPassword(event.target.value)} className="field pr-16" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 mt-[3px] -translate-y-1/2 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100">{showPassword ? "Hide" : "Show"}</button>
          </span>
        </label>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={isSubmitting} className="btn-primary w-full py-3">
          {isSubmitting ? <><Spinner /> Signing in…</> : "Sign in"}
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600">New worker? <Link className="font-semibold text-amber-700 hover:text-amber-600" href="/signup">Create an account</Link></p>
    </AuthShell>
  );
}

function Spinner() {
  return <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" /><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>;
}
