import Link from "next/link";
import { Icon } from "@/components/sidebar";
import { PageShell } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { departmentModules } from "@/lib/department";
import { formatDate, greetingIST } from "@/lib/dates";
import { managementRoles } from "@/lib/roles";

export const metadata = { title: "Dashboard" };

export default async function ManagementDashboard() {
  const { profile, supabase, user } = await requireRole(managementRoles);
  // Show only the modules this role has been granted (admins configure this on the Users page).
  const checks = await Promise.all(departmentModules.map((item) => supabase.rpc("has_permission", { target_module: item.permission, target_action: "view" })));
  const modules = departmentModules.filter((_, index) => checks[index].data === true);
  const { data: notifications } = await supabase.from("notifications").select("id, title, body, link, created_at").eq("user_id", user.id).is("read_at", null).order("created_at", { ascending: false }).limit(8);
  const firstName = profile.full_name.split(" ")[0] || profile.full_name;
  const siteRole = ["manager", "project_manager", "site_manager"].includes(profile.role);

  return (
    <PageShell name={profile.full_name} role={profile.role} eyebrow={profile.role.replace(/_/g, " ")} title={`${greetingIST()}, ${firstName}`} subtitle="Open a module to get started. Your administrator controls which modules you can use.">
      <section id="work" className="scroll-mt-6">
        {modules.length || siteRole ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {siteRole ? <ModuleCard href="/manager/projects" icon="building" title="My sites" description="Attendance, expenses, materials, tasks and daily logs." /> : null}
            {modules.map((item) => <ModuleCard key={item.key} href={item.href} icon={item.icon} title={item.title} description={item.description} />)}
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="font-semibold">No modules enabled yet</p>
            <p className="mt-1 text-sm text-slate-500">Ask your administrator to grant permissions for your role on the Users page.</p>
          </div>
        )}
      </section>

      <section id="notifications" className="card scroll-mt-6 p-5 sm:p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Notifications</h2>{notifications?.length ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">{notifications.length} new</span> : null}</div>
        {notifications?.length ? (
          <ul className="mt-3 divide-y divide-slate-100">
            {notifications.map((item) => (
              <li key={item.id} className="flex items-start gap-3 py-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                <div className="min-w-0 flex-1"><p className="font-medium">{item.link ? <Link href={item.link} className="hover:text-amber-700">{item.title}</Link> : item.title}</p>{item.body ? <p className="text-sm text-slate-500">{item.body}</p> : null}</div>
                <span className="shrink-0 text-xs text-slate-400">{formatDate(item.created_at)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="mt-3 text-sm text-slate-500">You are all caught up.</p>}
      </section>
    </PageShell>
  );
}

function ModuleCard({ href, icon, title, description }: { href: string; icon: Parameters<typeof Icon>[0]["name"]; title: string; description: string }) {
  return (
    <Link href={href} className="card group p-6 transition hover:-translate-y-0.5 hover:border-amber-300">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-950 text-amber-400 transition group-hover:bg-amber-400 group-hover:text-slate-950"><Icon name={icon} className="h-5 w-5" /></span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
      <p className="mt-4 text-sm font-medium text-amber-700">Open →</p>
    </Link>
  );
}
