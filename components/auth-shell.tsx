import Link from "next/link";

const highlights = [
  ["Daily attendance", "Mark workers present, half-day or on leave per site."],
  ["Expenses & receipts", "Upload bills and track every rupee against budget."],
  ["Wages & advances", "Net payable salary calculated automatically."],
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-amber-500/25 blur-3xl" />
        <Brand dark />
        <div className="relative mt-auto max-w-md">
          <p className="eyebrow text-amber-400">Construction management</p>
          <h2 className="mt-3 text-4xl font-bold leading-tight tracking-tight">Every site, worker and rupee — in one place.</h2>
          <ul className="mt-10 space-y-5">
            {highlights.map(([title, body]) => (
              <li key={title} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                </span>
                <div><p className="font-semibold">{title}</p><p className="text-sm text-slate-400">{body}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-xs text-slate-500">© {new Date().getFullYear()} BuildTrack</p>
      </div>
      <div className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md animate-in">
          <div className="mb-8 lg:hidden"><Brand /></div>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/login" className={`relative flex items-center gap-2.5 text-xl font-bold tracking-tight ${dark ? "text-white" : "text-slate-950"}`}>
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" /></svg>
      </span>
      <span>Build<span className="text-amber-500">Track</span></span>
    </Link>
  );
}
