import { Sidebar } from "@/components/sidebar";
import { Role } from "@/lib/roles";

export const fieldClass = "w-full rounded-lg border px-3 py-2 text-sm";
export const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
export const label = (value: string) => value.replace(/_/g, " ");

export function PageShell({ name, role, eyebrow, title, subtitle, children }: { name: string; role: Role; eyebrow: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen">
      <Sidebar name={name} role={role} />
      <section className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-2 text-slate-500">{subtitle}</p> : null}
          <div className="mt-8 space-y-6">{children}</div>
        </div>
      </section>
    </main>
  );
}

export function Panel({ title, meta, children, className = "" }: { title: string; meta?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-bold">{title}</h2>{meta ? <span className="text-xs text-slate-500">{meta}</span> : null}</div>
      {children}
    </section>
  );
}

export function StatCard({ title, value, hint }: { title: string; value: string | number; hint?: string }) {
  return <article className="card min-w-0 p-4 sm:p-5"><p className="text-xs font-medium text-slate-500 sm:text-sm">{title}</p><p className="mt-1.5 break-words text-xl font-bold tracking-tight tabular-nums sm:mt-2 sm:text-2xl">{value}</p>{hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}</article>;
}

export function DataTable({ headers, rows, empty = "No records yet" }: { headers: string[]; rows: React.ReactNode[][]; empty?: string }) {
  return (
    <div className="-mx-5 overflow-x-auto sm:-mx-6">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <thead className="bg-slate-50/80"><tr>{headers.map((header) => <th key={header} className="px-5 py-2.5 sm:px-6">{header}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => <tr key={index} className="border-t border-slate-100">{row.map((cell, j) => <td key={j} className="px-5 py-3 sm:px-6">{cell ?? "—"}</td>)}</tr>)
            : <tr><td colSpan={headers.length} className="px-6 py-10 text-center text-sm text-slate-500">{empty}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

const tones: Record<string, string> = {
  new: "bg-sky-50 text-sky-700", contacted: "bg-indigo-50 text-indigo-700", site_visit: "bg-violet-50 text-violet-700", estimate: "bg-amber-50 text-amber-700", quotation: "bg-amber-50 text-amber-700", negotiation: "bg-orange-50 text-orange-700", won: "bg-emerald-50 text-emerald-700", lost: "bg-slate-100 text-slate-600",
  pending: "bg-amber-50 text-amber-700", approved: "bg-sky-50 text-sky-700", ordered: "bg-indigo-50 text-indigo-700", received: "bg-emerald-50 text-emerald-700", rejected: "bg-red-50 text-red-700",
  unpaid: "bg-red-50 text-red-700", partial: "bg-amber-50 text-amber-700", paid: "bg-emerald-50 text-emerald-700", overdue: "bg-red-100 text-red-800",
  todo: "bg-slate-100 text-slate-700", in_progress: "bg-sky-50 text-sky-700", blocked: "bg-red-50 text-red-700", completed: "bg-emerald-50 text-emerald-700",
  open: "bg-amber-50 text-amber-700", done: "bg-emerald-50 text-emerald-700",
  present: "bg-emerald-50 text-emerald-700", half_day: "bg-amber-50 text-amber-700", leave: "bg-sky-50 text-sky-700", absent: "bg-red-50 text-red-700",
  low: "bg-slate-100 text-slate-600", medium: "bg-sky-50 text-sky-700", high: "bg-orange-50 text-orange-700", urgent: "bg-red-50 text-red-700",
};
export function Badge({ value }: { value: string }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tones[value] ?? "bg-slate-100 text-slate-600"}`}>{label(value)}</span>;
}

/** Small inline form that changes a record's status with one select + button. */
export function StatusForm({ action, hidden, options, current }: { action: (form: FormData) => Promise<void>; hidden: Record<string, string>; options: readonly string[]; current: string }) {
  return (
    <form action={action} className="flex items-center gap-1.5">
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <select name="status" defaultValue={current} aria-label="Status" className="rounded-md border px-2 py-1 text-xs capitalize">{options.map((option) => <option key={option} value={option}>{label(option)}</option>)}</select>
      <button className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50">Save</button>
    </form>
  );
}

export function MigrationNotice({ tables }: { tables: string }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      <p className="font-semibold">Database setup needed</p>
      <p className="mt-1">The {tables} tables are not in your Supabase database yet. Run <code className="rounded bg-amber-100 px-1">supabase/enterprise-upgrade.sql</code> and then <code className="rounded bg-amber-100 px-1">supabase/repair-permission-rls.sql</code> in the Supabase SQL Editor, then reload this page.</p>
    </div>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  return <button className="btn-primary w-full">{children}</button>;
}
