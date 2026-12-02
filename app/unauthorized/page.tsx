import Link from "next/link";
import { signOut } from "@/lib/actions";

export default function UnauthorizedPage() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="card w-full max-w-md p-8 text-center animate-in">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-amber-100 text-amber-700">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
        </span>
        <h1 className="mt-5 text-2xl font-bold">Access restricted</h1>
        <p className="mt-3 text-slate-600">Your account does not have permission to open this page, or it has been deactivated. Contact your administrator if this looks wrong.</p>
        <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href="/" className="btn-dark">Go to my dashboard</Link>
          <form action={signOut}><button className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Sign out</button></form>
        </div>
      </section>
    </main>
  );
}
