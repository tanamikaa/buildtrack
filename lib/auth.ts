import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PermissionAction, PermissionModule, Role } from "@/lib/roles";

export async function getCurrentProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("id, full_name, email, phone, role, is_active").eq("id", user.id).single();
  return { supabase, user, profile: profile ? { ...profile, role: profile.role as Role } : null };
}
export async function requireRole(allowed: Role[]) {
  const current = await getCurrentProfile();
  if (!current.user || !current.profile) redirect("/login");
  if (!current.profile.is_active || !allowed.includes(current.profile.role)) redirect("/unauthorized");
  return { supabase: current.supabase, user: current.user, profile: current.profile };
}

export async function requirePermission(module: PermissionModule, action: PermissionAction) {
  const current = await getCurrentProfile();
  if (!current.user || !current.profile) redirect("/login");
  if (!current.profile.is_active) redirect("/unauthorized");
  if (current.profile.role === "admin") return { supabase: current.supabase, user: current.user, profile: current.profile };
  if (current.profile.role === "worker") redirect("/unauthorized");

  const { data: allowed, error } = await current.supabase.rpc("has_permission", {
    target_module: module,
    target_action: action,
  });
  if (error || !allowed) redirect("/unauthorized");
  return { supabase: current.supabase, user: current.user, profile: current.profile };
}

export async function requireAnyPermission(permissions: { module: PermissionModule; action: PermissionAction }[]) {
  const current = await getCurrentProfile();
  if (!current.user || !current.profile) redirect("/login");
  if (!current.profile.is_active) redirect("/unauthorized");
  if (current.profile.role === "admin") return { supabase: current.supabase, user: current.user, profile: current.profile };
  if (current.profile.role === "worker") redirect("/unauthorized");

  const checks = await Promise.all(permissions.map(({ module, action }) => current.supabase.rpc("has_permission", {
    target_module: module,
    target_action: action,
  })));
  if (!checks.some(({ data, error }) => !error && data === true)) redirect("/unauthorized");
  return { supabase: current.supabase, user: current.user, profile: current.profile };
}
