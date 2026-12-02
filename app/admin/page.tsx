import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Icon, Sidebar } from "@/components/sidebar";
import { formatDate, greetingIST, monthStartIST } from "@/lib/dates";

const money = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default async function AdminDashboard() {
  const { supabase, profile } = await requireRole(["admin"]);
  const start = monthStartIST();
  const [{ count: activeProjects }, { count: workers }, { data: expenses }, { data: advances }, { data: recent }] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "worker").eq("is_active", true),
    supabase.from("expenses").select("amount").gte("expense_date", start),
    supabase.from("advances").select("amount").gte("advance_date", start),
    supabase.from("expenses").select("id, description, amount, expense_date, category, projects(name)").order("expense_date", { ascending: false }).limit(6),
  ]);
  const sum = (rows: { amount: number }[] | null) => rows?.reduce((total, row) => total + Number(row.amount), 0) ?? 0;
  const cards = [
    { label: "Active projects", value: String(activeProjects ?? 0), icon: "building", tone: "bg-amber-50 text-amber-600", href: "/admin/projects" },
    { label: "Active workers", value: String(workers ?? 0), icon: "users", tone: "bg-sky-50 text-sky-600", href: "/admin/workers" },
    { label: "Expenses this month", value: money(sum(expenses)), icon: "receipt", tone: "bg-rose-50 text-rose-600", href: "/admin/expenses" },
    { label: "Advances this month", value: money(sum(advances)), icon: "cash", tone: "bg-emerald-50 text-emerald-600", href: "/admin/advances" },
  ] as const;
  const quick = [
    { label: "Add a project", href: "/admin/projects", icon: "building" },
    { label: "Mark attendance", href: "/admin/attendance", icon: "calendar" },
    { label: "Record expense", href: "/admin/expenses", icon: "receipt" },
    { label: "Manage users", href: "/admin/users", icon: "shield" },
  ] as const;
  const firstName = profile.full_name.split(" ")[0] || profile.full_name;

  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <Sidebar name={profile.full_name} role="admin" />
      <section className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl">
          <p className="eyebrow">Admin portal</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{greetingIST()}, {firstName} 👋</h1>
          <p className="mt-2 text-slate-500">Here is what is happening across your sites this month.</p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {cards.map((card) => (
              <Link key={card.label} href={card.href} className="card group min-w-0 p-4 transition hover:-translate-y-0.5 hover:border-amber-300 sm:p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500 sm:text-sm">{card.label}</p>
                  <span className={`hidden h-9 w-9 place-items-center rounded-lg sm:grid ${card.tone}`}><Icon name={card.icon} className="h-[18px] w-[18px]" /></span>
                </div>
                <p className="mt-3 break-words text-xl font-bold tracking-tight text-slate-950 sm:mt-4 sm:text-3xl">{card.value}</p>
                <p className="mt-1 text-xs text-slate-400 transition group-hover:text-amber-600">View details →</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Recent expenses</h2>
                <Link href="/admin/expenses" className="text-sm font-medium text-amber-700 hover:text-amber-600">View all</Link>
              </div>
              {recent?.length ? (
                <ul className="mt-4 divide-y divide-slate-100">
                  {recent.map((item) => {
                    const project = Array.isArray(item.projects) ? item.projects[0]?.name : (item.projects as { name?: string } | null)?.name;
                    return (
                      <li key={item.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Icon name="receipt" /></span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{item.description || <span className="capitalize">{item.category}</span>}</p>
                            <p className="truncate text-xs text-slate-500"><span className="capitalize">{item.category}</span>{project ? ` · ${project}` : ""} · {formatDate(item.expense_date)}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-semibold tabular-nums">{money(Number(item.amount))}</span>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="mt-4 rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No expenses yet. Add one from the Expenses page.</p>}
            </section>

            <section className="card h-fit p-5 sm:p-6">
              <h2 className="text-lg font-bold">Quick actions</h2>
              <div className="mt-4 grid gap-2">
                {quick.map((item) => (
                  <Link key={item.label} href={item.href} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:border-amber-300 hover:bg-amber-50/50">
                    <span className="grid h-8 w-8 place-items-center rounded-md bg-slate-100 text-slate-600"><Icon name={item.icon} /></span>
                    {item.label}
                    <span className="ml-auto text-slate-400">→</span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
