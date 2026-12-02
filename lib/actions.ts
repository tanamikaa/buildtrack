"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAnyPermission, requirePermission, requireRole } from "@/lib/auth";
import { assignableRoles, projectManagementRoles, roles } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import { todayIST } from "@/lib/dates";
const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim(); const amount = (form: FormData, key: string) => Number(value(form, key));
async function requireManagedProject(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, role: typeof roles[number], projectId: string) {
  if (!projectManagementRoles.includes(role)) return;
  const { data } = await supabase.from("projects").select("id").eq("id", projectId).eq("manager_id", userId).maybeSingle();
  if (!data) redirect("?error=You can only manage projects assigned to you");
}
async function requireAssignedWorker(supabase: Awaited<ReturnType<typeof createClient>>, workerId: string, projectId: string) {
  const { data } = await supabase.from("worker_assignments").select("id").eq("worker_id", workerId).eq("project_id", projectId).eq("status", "active").maybeSingle();
  if (!data) redirect("?error=Worker is not assigned to this project");
}
export async function createDailyWorkLog(form: FormData) {
  const { supabase, user, profile } = await requireAnyPermission([{ module: "operations", action: "create" }]);
  const projectId = value(form, "project_id"), logDate = value(form, "log_date"), summary = value(form, "summary");
  if (!projectId || !logDate || !summary) redirect("?error=Choose a project, date, and work description");
  await requireManagedProject(supabase, user.id, profile.role, projectId);
  const { error } = await supabase.from("daily_logs").upsert({ project_id: projectId, created_by: user.id, log_date: logDate, summary, work_completed: value(form, "work_completed") || null, notes: value(form, "notes") || null }, { onConflict: "project_id,log_date" });
  if (error) redirect(`?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/manager/projects"); revalidatePath("/admin/daily-work");
}
export async function createMaterialRequest(form: FormData) {
  const { supabase, user, profile } = await requireAnyPermission([{ module: "operations", action: "create" }, { module: "procurement", action: "create" }]);
  const projectId = value(form, "project_id"), material = value(form, "material"), quantity = amount(form, "quantity"), unit = value(form, "unit");
  const allowedStatuses = ["pending", "approved", "ordered", "received", "rejected"];
  const status = value(form, "status") || "pending";
  if (!projectId || !material || quantity <= 0 || !unit || !allowedStatuses.includes(status)) redirect("?error=Enter a material, quantity, unit, and valid status");
  await requireManagedProject(supabase, user.id, profile.role, projectId);
  const { error } = await supabase.from("material_requests").insert({ project_id: projectId, requested_by: user.id, material, quantity, unit, required_date: value(form, "required_date") || null, priority: "medium", status, notes: value(form, "notes") || null });
  if (error) redirect(`?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/manager/projects"); revalidatePath("/admin/materials"); revalidatePath("/management/procurement");
}
export async function signOut() { const supabase = await createClient(); await supabase.auth.signOut(); revalidatePath("/", "layout"); redirect("/"); }
export async function createProject(form: FormData) { const { supabase } = await requireRole(["admin"]); const budget = amount(form, "budget"), managerId = value(form, "manager_id") || null; if (!value(form, "name") || budget < 0) redirect("?error=Enter+a+project+name+and+a+valid+budget"); if (managerId) { const { data: manager } = await supabase.from("profiles").select("id").eq("id", managerId).eq("is_active", true).in("role", ["manager", "project_manager", "site_manager"]).maybeSingle(); if (!manager) redirect("?error=Choose an active Manager or Supervisor"); } const { error } = await supabase.from("projects").insert({ name: value(form, "name"), client_name: value(form, "client_name") || null, location: value(form, "location") || null, description: value(form, "description") || null, budget, status: value(form, "status") || "planning", start_date: value(form, "start_date") || null, expected_end_date: value(form, "expected_end_date") || null, manager_id: managerId }); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/projects"); revalidatePath("/manager/projects"); }
export async function updateProject(form: FormData) { const { supabase } = await requireRole(["admin"]); const projectId = value(form, "project_id"), budget = amount(form, "budget"), managerId = value(form, "manager_id") || null; if (!projectId || !value(form, "name") || budget < 0) redirect("?error=Enter a project name and a valid budget"); if (managerId) { const { data: manager } = await supabase.from("profiles").select("id").eq("id", managerId).eq("is_active", true).in("role", ["manager", "project_manager", "site_manager"]).maybeSingle(); if (!manager) redirect("?error=Choose an active Manager or Supervisor"); } const { error } = await supabase.from("projects").update({ name: value(form, "name"), client_name: value(form, "client_name") || null, location: value(form, "location") || null, description: value(form, "description") || null, budget, status: value(form, "status") || "planning", start_date: value(form, "start_date") || null, expected_end_date: value(form, "expected_end_date") || null, manager_id: managerId }).eq("id", projectId); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/projects"); revalidatePath("/admin/users"); revalidatePath("/manager/projects"); }
export async function updateEmployeeProfile(form: FormData) { const { supabase, user } = await requireRole(["admin"]); const userId = value(form, "user_id"); if (!userId || !value(form, "full_name")) redirect("?error=Enter a name"); const { error } = await supabase.from("profiles").update({ full_name: value(form, "full_name"), phone: value(form, "phone") || null }).eq("id", userId); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/users"); if (userId === user.id) revalidatePath("/admin"); }
export async function assignWorkerToProject(form: FormData) {
  const { supabase } = await requireRole(["admin"]);
  const workerId = value(form, "worker_id"), projectId = value(form, "project_id"), dailyWage = amount(form, "daily_wage");
  if (!workerId || !projectId || dailyWage < 0) redirect("?error=Choose a worker, project, and valid daily wage");
  const { data: worker } = await supabase.from("profiles").select("id").eq("id", workerId).eq("role", "worker").eq("is_active", true).maybeSingle();
  if (!worker) redirect("?error=Choose an active worker");
  const assignedDate = value(form, "assigned_date") || todayIST();
  const { data: existing } = await supabase.from("worker_assignments").select("id").eq("worker_id", workerId).eq("project_id", projectId).eq("status", "active").order("created_at", { ascending: false }).limit(1).maybeSingle();
  const { data: sameDay } = existing ? { data: null } : await supabase.from("worker_assignments").select("id").eq("worker_id", workerId).eq("project_id", projectId).eq("assigned_date", assignedDate).maybeSingle();
  const result = existing
    ? await supabase.from("worker_assignments").update({ daily_wage: dailyWage }).eq("id", existing.id)
    : sameDay
      ? await supabase.from("worker_assignments").update({ daily_wage: dailyWage, status: "active", end_date: null }).eq("id", sameDay.id)
      : await supabase.from("worker_assignments").insert({ worker_id: workerId, project_id: projectId, daily_wage: dailyWage, assigned_date: assignedDate, status: "active" });
  if (result.error) redirect(`?error=${encodeURIComponent(result.error.message)}`);
  revalidatePath("/admin/projects"); revalidatePath("/admin/workers"); revalidatePath("/worker"); revalidatePath("/manager/projects");
}
export async function removeWorkerFromProject(form: FormData) {
  const { supabase } = await requireRole(["admin"]);
  const assignmentId = value(form, "assignment_id");
  if (!assignmentId) redirect("?error=Choose an assignment");
  const { error } = await supabase.from("worker_assignments").update({ status: "completed", end_date: todayIST() }).eq("id", assignmentId);
  if (error) redirect(`?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/projects"); revalidatePath("/admin/workers"); revalidatePath("/worker"); revalidatePath("/manager/projects");
}
export async function createExpense(form: FormData) {
  const { supabase, user, profile } = await requireAnyPermission([{ module: "finance", action: "create" }, { module: "operations", action: "create" }]);
  const projectId = value(form, "project_id"), total = amount(form, "amount");
  if (total <= 0 || !projectId) redirect("?error=Choose+a+project+and+enter+a+positive+amount");
  await requireManagedProject(supabase, user.id, profile.role, projectId);

  const receipt = form.get("receipt");
  let receiptPath: string | null = null;
  if (receipt instanceof File && receipt.size > 0) {
    if (receipt.size > 10 * 1024 * 1024) redirect("?error=Receipt must be 10 MB or smaller");
    if (!receipt.type.startsWith("image/") && receipt.type !== "application/pdf") redirect("?error=Receipt must be an image or PDF");
    const safeName = receipt.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    receiptPath = `${projectId}/${crypto.randomUUID()}-${safeName}`;
    const upload = await supabase.storage.from("receipts").upload(receiptPath, receipt, { contentType: receipt.type, upsert: false });
    if (upload.error) redirect(`?error=${encodeURIComponent(`Receipt upload failed: ${upload.error.message}`)}`);
  }

  const { error } = await supabase.from("expenses").insert({ project_id: projectId, category: value(form, "category"), amount: total, description: value(form, "description") || null, expense_date: value(form, "expense_date"), receipt_path: receiptPath, created_by: user.id });
  if (error) {
    if (receiptPath) await supabase.storage.from("receipts").remove([receiptPath]);
    redirect(`?error=${encodeURIComponent(error.message)}`);
  }
  revalidatePath("/admin/expenses"); revalidatePath("/manager/expenses"); revalidatePath("/manager/projects"); revalidatePath("/management/finance"); revalidatePath("/admin");
}
export async function createAdvance(form: FormData) { const { supabase, user, profile } = await requireAnyPermission([{ module: "finance", action: "create" }, { module: "workforce", action: "create" }, { module: "operations", action: "create" }]); const total = amount(form, "amount"), workerId = value(form, "worker_id"), projectId = value(form, "project_id"); if (total <= 0 || !workerId) redirect("?error=Choose+a+worker+and+enter+a+positive+amount"); if (projectId && projectManagementRoles.includes(profile.role)) { await requireManagedProject(supabase, user.id, profile.role, projectId); await requireAssignedWorker(supabase, workerId, projectId); } const { error } = await supabase.from("advances").insert({ worker_id: workerId, project_id: projectId || null, amount: total, advance_date: value(form, "advance_date"), reason: value(form, "reason") || null, notes: value(form, "notes") || null, created_by: user.id }); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/advances"); revalidatePath("/manager/advances"); revalidatePath("/management/workforce"); revalidatePath("/admin"); }
export async function saveAttendance(form: FormData) { const { supabase, user, profile } = await requireAnyPermission([{ module: "workforce", action: "edit" }, { module: "operations", action: "edit" }]); const workerId = value(form, "worker_id"), projectId = value(form, "project_id"), date = value(form, "attendance_date"); if (!workerId || !projectId || !date) redirect("?error=Choose+a+project,+worker,+and+date"); await requireManagedProject(supabase, user.id, profile.role, projectId); if (projectManagementRoles.includes(profile.role)) await requireAssignedWorker(supabase, workerId, projectId); const { error } = await supabase.from("attendance").upsert({ worker_id: workerId, project_id: projectId, attendance_date: date, status: value(form, "status"), overtime_hours: amount(form, "overtime_hours") || 0, notes: value(form, "notes") || null }, { onConflict: "worker_id,project_id,attendance_date" }); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/attendance"); revalidatePath("/manager/attendance"); revalidatePath("/manager/projects"); revalidatePath("/management/workforce"); }
export async function setUserRole(form: FormData) { const { supabase, user } = await requireRole(["admin"]); const userId = value(form, "user_id"), role = value(form, "role"); if (!userId || userId === user.id || !assignableRoles.includes(role as typeof assignableRoles[number])) redirect("?error=Choose+a+valid+role"); const { error } = await supabase.from("profiles").update({ role }).eq("id", userId); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/users"); revalidatePath("/admin/projects"); }
export async function setUserActive(form: FormData) { const { supabase, user } = await requireRole(["admin"]); const userId = value(form, "user_id"), isActive = value(form, "is_active") === "true"; if (!userId || userId === user.id) redirect("?error=You+cannot+change+your+own+account+status"); const { error } = await supabase.from("profiles").update({ is_active: isActive }).eq("id", userId); if (error) redirect(`?error=${encodeURIComponent(error.message)}`); revalidatePath("/admin/users"); }
export async function setRolePermission(form: FormData) { const { supabase } = await requireRole(["admin"]); const role = value(form, "role"), module = value(form, "module"), action = value(form, "action"), enabled = value(form, "enabled") === "true"; const allowedModules = ["users", "sales", "projects", "operations", "finance", "procurement", "workforce"]; const allowedActions = ["view", "create", "edit", "delete", "approve"]; if (!roles.includes(role as typeof roles[number]) || role === "admin" || !allowedModules.includes(module) || !allowedActions.includes(action)) redirect("?error=Choose+a+valid+permission"); const result = enabled ? await supabase.from("role_permissions").upsert({ role, module, action }) : await supabase.from("role_permissions").delete().eq("role", role).eq("module", module).eq("action", action); if (result.error) redirect(`?error=${encodeURIComponent(result.error.message)}`); revalidatePath("/admin/users"); }
