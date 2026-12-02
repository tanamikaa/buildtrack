import { Sidebar } from "@/components/sidebar";
import { AdminUsers } from "@/components/admin-users";
import { requireRole } from "@/lib/auth";

export default async function UsersPage() {
  const { supabase, profile } = await requireRole(["admin"]);
  const [{ data: users }, { data: projects }, { data: permissions }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, phone, role, is_active, created_at").order("full_name"),
    supabase.from("projects").select("id, name, status, location, manager_id").order("name"),
    supabase.from("role_permissions").select("role, module, action").order("module").order("action"),
  ]);
  return <main className="flex min-h-screen"><Sidebar name={profile.full_name} role="admin"/><section className="min-w-0 flex-1"><div className="mx-auto max-w-7xl"><p className="eyebrow">People & access</p><h1 className="mt-1 text-2xl font-bold sm:text-3xl">Employees</h1><p className="mt-2 text-slate-500">Manage accounts, roles, status, permissions, and project assignments.</p><div className="mt-8"><AdminUsers currentUserId={profile.id} users={users ?? []} projects={projects ?? []} permissions={permissions ?? []}/></div></div></section></main>;
}
