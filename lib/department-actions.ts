"use server";
// Server actions for the department modules (sales, finance, procurement, tasks).
// Every action re-checks permissions on the server; Supabase RLS enforces the same rules again.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { projectManagementRoles } from "@/lib/roles";
import { todayIST } from "@/lib/dates";
import { leadStatuses, materialStatuses, taskPriorities, taskStatuses } from "@/lib/department";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const optional = (form: FormData, key: string) => value(form, key) || null;
const num = (form: FormData, key: string) => Number(value(form, key));
const fail = (message: string): never => redirect(`?error=${encodeURIComponent(message)}`);


/* ---------- Sales ---------- */
export async function createLead(form: FormData) {
  const { supabase, user, profile } = await requirePermission("sales", "create");
  const name = value(form, "customer_name");
  if (!name) fail("Enter the customer name");
  const budget = value(form, "estimated_budget");
  if (budget && (Number.isNaN(Number(budget)) || Number(budget) < 0)) fail("Enter a valid budget");
  // Only sales managers may hand a lead to someone else; everyone else owns the leads they create.
  const assignedTo = profile.role === "sales_manager" ? value(form, "assigned_to") || user.id : user.id;
  const { error } = await supabase.from("leads").insert({
    customer_name: name, phone: optional(form, "phone"), email: optional(form, "email"), source: optional(form, "source"),
    property_type: optional(form, "property_type"), location: optional(form, "location"), estimated_budget: budget ? Number(budget) : null,
    description: optional(form, "description"), assigned_to: assignedTo, status: "new",
  });
  if (error) fail(error.message);
  revalidatePath("/management/sales");
}

export async function updateLeadStatus(form: FormData) {
  const { supabase } = await requirePermission("sales", "edit");
  const id = value(form, "lead_id"), status = value(form, "status");
  if (!id || !leadStatuses.includes(status as (typeof leadStatuses)[number])) fail("Choose a valid lead status");
  const { data, error } = await supabase.from("leads").update({ status, updated_at: new Date().toISOString() }).eq("id", id).select("id");
  if (error) fail(error.message);
  if (!data?.length) fail("You can only update leads assigned to you");
  revalidatePath("/management/sales");
}

export async function createFollowUp(form: FormData) {
  const { supabase, user } = await requirePermission("sales", "create");
  const leadId = value(form, "lead_id"), date = value(form, "follow_up_date");
  if (!leadId || !date) fail("Choose a lead and a follow-up date");
  const { error } = await supabase.from("follow_ups").insert({ lead_id: leadId, assigned_to: user.id, follow_up_date: date, notes: optional(form, "notes"), next_follow_up_date: optional(form, "next_follow_up_date"), status: "open" });
  if (error) fail(error.message);
  revalidatePath("/management/sales");
}

export async function completeFollowUp(form: FormData) {
  const { supabase } = await requirePermission("sales", "edit");
  const id = value(form, "follow_up_id");
  if (!id) fail("Choose a follow-up");
  const { error } = await supabase.from("follow_ups").update({ status: "done" }).eq("id", id);
  if (error) fail(error.message);
  revalidatePath("/management/sales");
}

export async function createCustomer(form: FormData) {
  const { supabase, user } = await requirePermission("sales", "create");
  const name = value(form, "name");
  if (!name) fail("Enter the customer name");
  const { error } = await supabase.from("customers").insert({ name, phone: optional(form, "phone"), email: optional(form, "email"), company_name: optional(form, "company_name"), address: optional(form, "address"), notes: optional(form, "notes"), assigned_salesperson: user.id });
  if (error) fail(error.message);
  revalidatePath("/management/sales"); revalidatePath("/management/finance");
}

/* ---------- Finance ---------- */
export async function createInvoice(form: FormData) {
  const { supabase } = await requirePermission("finance", "create");
  const number = value(form, "invoice_number"), amount = num(form, "amount"), tax = value(form, "tax") ? num(form, "tax") : 0;
  if (!number || !(amount >= 0) || !(tax >= 0) || Number.isNaN(amount)) fail("Enter an invoice number, amount and tax");
  const { error } = await supabase.from("invoices").insert({ invoice_number: number, amount, tax, due_date: optional(form, "due_date"), customer_id: optional(form, "customer_id"), project_id: optional(form, "project_id"), status: "unpaid" });
  if (error) fail(error.code === "23505" ? `Invoice number ${number} already exists` : error.message);
  revalidatePath("/management/finance");
}

export async function recordPayment(form: FormData) {
  const { supabase } = await requirePermission("finance", "create");
  const invoiceId = value(form, "invoice_id"), amount = num(form, "amount");
  if (!invoiceId || !(amount > 0)) fail("Choose an invoice and enter a positive amount");
  const { data: invoice } = await supabase.from("invoices").select("id, amount, tax").eq("id", invoiceId).maybeSingle();
  if (!invoice) fail("Invoice not found");
  const { error } = await supabase.from("payments").insert({ invoice_id: invoiceId, amount, payment_date: value(form, "payment_date") || todayIST(), payment_method: optional(form, "payment_method"), reference: optional(form, "reference"), notes: optional(form, "notes") });
  if (error) fail(error.message);
  // Keep the invoice status in step with what has been paid.
  const { data: paidRows } = await supabase.from("payments").select("amount").eq("invoice_id", invoiceId);
  const paid = (paidRows ?? []).reduce((sum, row) => sum + Number(row.amount), 0);
  const total = Number(invoice!.amount) + Number(invoice!.tax ?? 0);
  await supabase.from("invoices").update({ status: paid >= total ? "paid" : "partial" }).eq("id", invoiceId);
  revalidatePath("/management/finance");
}

/* ---------- Procurement ---------- */
export async function createSupplier(form: FormData) {
  const { supabase } = await requirePermission("procurement", "create");
  const name = value(form, "name");
  if (!name) fail("Enter the supplier name");
  const { error } = await supabase.from("suppliers").insert({ name, company: optional(form, "company"), phone: optional(form, "phone"), email: optional(form, "email"), address: optional(form, "address"), gst_number: optional(form, "gst_number"), notes: optional(form, "notes") });
  if (error) fail(error.message);
  revalidatePath("/management/procurement");
}

export async function updateMaterialStatus(form: FormData) {
  const { supabase } = await requirePermission("procurement", "edit");
  const id = value(form, "request_id"), status = value(form, "status");
  if (!id || !materialStatuses.includes(status as (typeof materialStatuses)[number])) fail("Choose a valid status");
  const { data, error } = await supabase.from("material_requests").update({ status }).eq("id", id).select("id");
  if (error) fail(error.message);
  if (!data?.length) fail("You do not have permission to update this request");
  revalidatePath("/management/procurement"); revalidatePath("/manager/projects"); revalidatePath("/admin/materials");
}

/* ---------- Project tasks (site workspace) ---------- */
async function ensureManagedProject(supabase: Awaited<ReturnType<typeof requirePermission>>["supabase"], userId: string, role: string, projectId: string) {
  if (!projectManagementRoles.includes(role as (typeof projectManagementRoles)[number])) return;
  const { data } = await supabase.from("projects").select("id").eq("id", projectId).eq("manager_id", userId).maybeSingle();
  if (!data) fail("You can only manage projects assigned to you");
}

export async function createTask(form: FormData) {
  const { supabase, user, profile } = await requirePermission("operations", "create");
  const projectId = value(form, "project_id"), title = value(form, "title"), priority = value(form, "priority") || "medium";
  if (!projectId || !title || !taskPriorities.includes(priority as (typeof taskPriorities)[number])) fail("Enter a task title and priority");
  await ensureManagedProject(supabase, user.id, profile.role, projectId);
  const { error } = await supabase.from("project_tasks").insert({ project_id: projectId, title, description: optional(form, "description"), priority, due_date: optional(form, "due_date"), assigned_to: user.id, status: "todo" });
  if (error) fail(error.message);
  revalidatePath("/manager/projects");
}

export async function updateTaskStatus(form: FormData) {
  const { supabase, user, profile } = await requirePermission("operations", "edit");
  const id = value(form, "task_id"), projectId = value(form, "project_id"), status = value(form, "status");
  if (!id || !projectId || !taskStatuses.includes(status as (typeof taskStatuses)[number])) fail("Choose a valid task status");
  await ensureManagedProject(supabase, user.id, profile.role, projectId);
  const { error } = await supabase.from("project_tasks").update({ status, completed_at: status === "completed" ? new Date().toISOString() : null }).eq("id", id).eq("project_id", projectId);
  if (error) fail(error.message);
  revalidatePath("/manager/projects");
}
