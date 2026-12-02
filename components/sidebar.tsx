"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { dashboardFor, Role } from "@/lib/roles";
import { signOut } from "@/lib/actions";

type IconName = "home" | "building" | "users" | "calendar" | "clipboard" | "box" | "receipt" | "wallet" | "cash" | "chart" | "shield" | "bell" | "briefcase";
type Item = readonly [label: string, href: string, icon: IconName];

const adminItems: Item[] = [["Dashboard", "/admin", "home"], ["Projects", "/admin/projects", "building"], ["Workers", "/admin/workers", "users"], ["Attendance", "/admin/attendance", "calendar"], ["Daily Work", "/admin/daily-work", "clipboard"], ["Materials", "/admin/materials", "box"], ["Expenses", "/admin/expenses", "receipt"], ["Advances", "/admin/advances", "cash"], ["Salaries", "/admin/salaries", "wallet"], ["Reports", "/admin/reports", "chart"], ["Sales", "/management/sales", "briefcase"], ["Finance", "/management/finance", "wallet"], ["Procurement", "/management/procurement", "box"], ["Users", "/admin/users", "shield"]];
const siteItems: Item[] = [["Dashboard", "/management", "home"], ["My Sites", "/manager/projects", "building"], ["Reports", "/manager/reports", "chart"]];
const workerItems: Item[] = [["Dashboard", "/worker", "home"], ["My Projects", "/worker#projects", "building"], ["My Attendance", "/worker#attendance", "calendar"], ["My Advances", "/worker#advances", "cash"], ["My Salary", "/worker#salary", "wallet"]];
// Each department role sees its own module; the dashboard lists any extra modules an admin grants.
const departmentModule: Record<string, Item> = {
  sales_manager: ["Sales", "/management/sales", "briefcase"], sales_executive: ["Sales", "/management/sales", "briefcase"],
  finance_manager: ["Finance", "/management/finance", "wallet"], purchase_manager: ["Procurement", "/management/procurement", "box"],
  hr_manager: ["Workforce", "/management/workforce", "users"],
};
const departmentItemsFor = (role: string): Item[] => [["Dashboard", "/management", "home"], ...(departmentModule[role] ? [departmentModule[role]] : []), ["Notifications", "/management#notifications", "bell"]];

const icons: Record<IconName, string> = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  building: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 19v-1a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.75",
  calendar: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M8 14l2.5 2.5L16 12",
  clipboard: "M9 3h6a1 1 0 0 1 1 1v2H8V4a1 1 0 0 1 1-1M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 12h8M8 16h5",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  receipt: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6M9 16h3",
  wallet: "M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2M17 14h.01",
  cash: "M2 7h20v10H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 7v10M18 7v10",
  chart: "M3 3v18h18M8 16v-5M12 16V8M16 16v-3M20 16V6",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6zM9 12l2 2 4-4",
  bell: "M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.5 20a1.5 1.5 0 0 0 3 0",
  briefcase: "M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18",
};

export function Icon({ name, className = "h-4 w-4" }: { name: IconName; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={icons[name]} /></svg>;
}

const roleLabel = (role: string) => role.replace(/_/g, " ");
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";

export function Sidebar({ name, role }: { name: string; role: Role }) {
  const pathname = usePathname();
  const [sheet, setSheet] = useState(false);
  const items = role === "admin" ? adminItems : role === "worker" ? workerItems : role === "manager" || role === "project_manager" || role === "site_manager" ? siteItems : departmentItemsFor(role);
  // Only the exact dashboard route (or a sub-route of a section) is "active". Hash links never are.
  const isActive = (href: string) => !href.includes("#") && (pathname === href || (href.split("/").length > 2 && pathname.startsWith(`${href}/`)));

  // Mobile bottom bar: first 4 destinations + "More" sheet when there are extra ones.
  const primary = items.length > 5 ? items.slice(0, 4) : items;
  const hasMore = items.length > 5;
  const moreActive = hasMore && items.slice(4).some(([, href]) => isActive(href));

  return (
    <aside className="sticky top-0 z-30 flex w-full shrink-0 flex-col border-b border-white/10 bg-slate-950 px-4 py-2.5 text-slate-300 md:h-screen md:w-64 md:border-b-0 md:px-4 md:py-6">
      {/* No backdrop-filter on this <aside>: it would trap the fixed bottom bar inside the header. */}
      <div className="flex items-center justify-between gap-3 md:block">
        <Link href={dashboardFor(role)} className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white md:mb-8 md:px-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20"><Icon name="building" className="h-[18px] w-[18px]" /></span>
          <span>Build<span className="text-amber-400">Track</span></span>
        </Link>
        {/* compact account chip on phones */}
        <div className="flex items-center gap-1 md:hidden">
          <span title={`${name} · ${roleLabel(role)}`} className="grid h-8 w-8 place-items-center rounded-full bg-amber-400/15 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">{initials(name)}</span>
          <form action={signOut}><button title="Sign out" aria-label="Sign out" className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-amber-300"><SignOutIcon /></button></form>
        </div>
      </div>

      {/* ===== phone bottom tab bar ===== */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_30px_-12px_rgba(15,23,42,0.25)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-around">
          {primary.map(([label, href, icon]) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href} onClick={() => setSheet(false)} aria-current={active ? "page" : undefined} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[10.5px] font-medium">
                <span className={`grid h-8 w-12 place-items-center rounded-full transition ${active ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30" : "text-slate-500"}`}><Icon name={icon} className="h-5 w-5" /></span>
                <span className={`max-w-full truncate ${active ? "font-semibold text-slate-950" : "text-slate-500"}`}>{label}</span>
              </Link>
            );
          })}
          {hasMore ? (
            <button type="button" onClick={() => setSheet((open) => !open)} aria-expanded={sheet} className="flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1 text-[10.5px] font-medium">
              <span className={`grid h-8 w-12 place-items-center rounded-full transition ${sheet || moreActive ? "bg-slate-950 text-amber-400" : "text-slate-500"}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
              </span>
              <span className={sheet || moreActive ? "font-semibold text-slate-950" : "text-slate-500"}>More</span>
            </button>
          ) : null}
        </div>
      </nav>

      {/* ===== phone "More" sheet ===== */}
      {hasMore && sheet ? (
        <div className="fixed inset-0 z-30 md:hidden" role="dialog" aria-modal="true" aria-label="All pages">
          <button type="button" aria-label="Close menu" onClick={() => setSheet(false)} className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" />
          <div className="sheet-up absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-4 pb-28 pt-3 shadow-2xl">
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200" />
            <p className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">All pages</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {items.map(([label, href, icon]) => {
                const active = isActive(href);
                return (
                  <Link key={href} href={href} onClick={() => setSheet(false)} className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-center text-xs font-medium transition ${active ? "border-amber-300 bg-amber-50 text-slate-950" : "border-slate-200 text-slate-600 active:bg-slate-50"}`}>
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${active ? "bg-amber-400 text-slate-950" : "bg-slate-100 text-slate-600"}`}><Icon name={icon} className="h-5 w-5" /></span>
                    {label}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      <p className="mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 md:block">Menu</p>
      <nav className="hidden md:flex md:flex-1 md:flex-col md:gap-1 md:overflow-y-auto">
        {items.map(([label, href, icon]) => {
          const active = isActive(href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`group relative flex shrink-0 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              {active ? <span className="absolute inset-y-1.5 left-0 hidden w-1 rounded-r-full bg-amber-400 md:block" /> : null}
              <Icon name={icon} className={`h-[18px] w-[18px] ${active ? "text-amber-400" : "text-slate-500 group-hover:text-slate-300"}`} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 hidden items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 md:flex">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-400/15 text-sm font-semibold text-amber-300">{initials(name)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{name}</p>
          <p className="truncate text-xs capitalize text-slate-400">{roleLabel(role)}</p>
        </div>
        <form action={signOut}>
          <button title="Sign out" aria-label="Sign out" className="rounded-md p-2 text-slate-400 hover:bg-white/10 hover:text-amber-300"><SignOutIcon /></button>
        </form>
      </div>
    </aside>
  );
}

function SignOutIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>;
}
