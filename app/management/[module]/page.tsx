import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { createAdvance } from "@/lib/actions";
import { completeFollowUp, createCustomer, createFollowUp, createInvoice, createLead, createSupplier, recordPayment, updateLeadStatus, updateMaterialStatus } from "@/lib/department-actions";
import { departmentModules, isMissingTable, leadStatuses, materialStatuses } from "@/lib/department";
import { formatDate, monthStartIST, todayIST } from "@/lib/dates";
import { PermissionAction, PermissionModule } from "@/lib/roles";
import { Badge, DataTable, fieldClass, label, MigrationNotice, money, PageShell, Panel, StatCard, StatusForm, SubmitButton } from "@/components/ui";

type Access = Awaited<ReturnType<typeof requirePermission>>;
const one = <T,>(value: T | T[] | null | undefined) => (Array.isArray(value) ? value[0] : value) ?? null;

export async function generateMetadata({ params }: { params: { module: string } }) {
  return { title: departmentModules.find((item) => item.key === params.module)?.title ?? "Workspace" };
}

export default async function DepartmentModulePage({ params }: { params: { module: string } }) {
  const config = departmentModules.find((item) => item.key === params.module);
  if (!config) notFound();
  const access = await requirePermission(config.permission as PermissionModule, "view");
  const can = async (action: PermissionAction) => {
    if (access.profile.role === "admin") return true;
    const { data } = await access.supabase.rpc("has_permission", { target_module: config.permission, target_action: action });
    return data === true;
  };
  const [canCreate, canEdit] = await Promise.all([can("create"), can("edit")]);
  const shell = { name: access.profile.full_name, role: access.profile.role, eyebrow: "Department workspace", title: config.title, subtitle: config.description };

  if (config.key === "sales") return <PageShell {...shell}><Sales access={access} canCreate={canCreate} canEdit={canEdit} /></PageShell>;
  if (config.key === "finance") return <PageShell {...shell}><Finance access={access} canCreate={canCreate} /></PageShell>;
  if (config.key === "procurement") return <PageShell {...shell}><Procurement access={access} canCreate={canCreate} canEdit={canEdit} /></PageShell>;
  return <PageShell {...shell}><Workforce access={access} canCreate={canCreate} /></PageShell>;
}

/* ================= SALES ================= */
async function Sales({ access, canCreate, canEdit }: { access: Access; canCreate: boolean; canEdit: boolean }) {
  const { supabase, profile } = access;
  const [leadsResult, followResult, customersResult, peopleResult] = await Promise.all([
    supabase.from("leads").select("id, customer_name, phone, email, source, property_type, location, estimated_budget, status, created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("follow_ups").select("id, follow_up_date, next_follow_up_date, notes, status, leads(customer_name)").order("follow_up_date", { ascending: true }).limit(100),
    supabase.from("customers").select("id, name, phone, email, company_name").order("created_at", { ascending: false }).limit(100),
    profile.role === "sales_manager" ? supabase.from("profiles").select("id, full_name").in("role", ["sales_manager", "sales_executive"]).eq("is_active", true).order("full_name") : Promise.resolve({ data: [] as { id: string; full_name: string }[] }),
  ]);
  if (isMissingTable(leadsResult.error) || isMissingTable(followResult.error) || isMissingTable(customersResult.error)) return <MigrationNotice tables="leads / follow_ups / customers" />;

  const leads = leadsResult.data ?? [];
  const followUps = followResult.data ?? [];
  const customers = customersResult.data ?? [];
  const open = leads.filter((lead) => lead.status !== "won" && lead.status !== "lost");
  const today = todayIST();

  return <>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard title="Total leads" value={leads.length} />
      <StatCard title="Open pipeline" value={open.length} />
      <StatCard title="Won" value={leads.filter((lead) => lead.status === "won").length} />
      <StatCard title="Pipeline value" value={money(open.reduce((sum, lead) => sum + Number(lead.estimated_budget ?? 0), 0))} />
    </div>

    <Panel title="Pipeline" meta="Leads by stage">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
        {leadStatuses.map((status) => <div key={status} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center"><p className="text-2xl font-bold">{leads.filter((lead) => lead.status === status).length}</p><p className="mt-1 text-xs capitalize text-slate-500">{label(status)}</p></div>)}
      </div>
    </Panel>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel title="Leads" meta={`${leads.length} total`}>
        <DataTable headers={["Customer", "Requirement", "Budget", "Stage", canEdit ? "Update" : "Added"]} empty="No leads yet. Add your first lead."
          rows={leads.map((lead) => [
            <div key="c"><p className="font-medium">{lead.customer_name}</p><p className="text-xs text-slate-500">{[lead.phone, lead.email].filter(Boolean).join(" · ") || "No contact"}</p></div>,
            <div key="r"><p>{lead.property_type || "—"}</p><p className="text-xs text-slate-500">{[lead.location, lead.source].filter(Boolean).join(" · ")}</p></div>,
            lead.estimated_budget ? money(Number(lead.estimated_budget)) : "—",
            <Badge key="s" value={lead.status} />,
            canEdit ? <StatusForm key="u" action={updateLeadStatus} hidden={{ lead_id: lead.id }} options={leadStatuses} current={lead.status} /> : formatDate(lead.created_at),
          ])} />
      </Panel>
      {canCreate ? (
        <Panel title="Add lead" className="h-fit">
          <form action={createLead} className="space-y-3">
            <input required name="customer_name" placeholder="Customer name *" className={fieldClass} />
            <div className="grid grid-cols-2 gap-2"><input name="phone" type="tel" placeholder="Phone" className={fieldClass} /><input name="email" type="email" placeholder="Email" className={fieldClass} /></div>
            <div className="grid grid-cols-2 gap-2">
              <select name="property_type" className={fieldClass} defaultValue=""><option value="">Property type</option>{["House", "Apartment", "Commercial", "Renovation", "Interior", "Other"].map((item) => <option key={item}>{item}</option>)}</select>
              <select name="source" className={fieldClass} defaultValue=""><option value="">Source</option>{["Referral", "Walk-in", "Phone call", "Website", "Social media", "Other"].map((item) => <option key={item}>{item}</option>)}</select>
            </div>
            <div className="grid grid-cols-2 gap-2"><input name="location" placeholder="Location" className={fieldClass} /><input name="estimated_budget" type="number" min="0" placeholder="Budget ₹" className={fieldClass} /></div>
            {peopleResult.data?.length ? <select name="assigned_to" className={fieldClass} defaultValue={profile.id}>{peopleResult.data.map((person) => <option key={person.id} value={person.id}>Assign to {person.full_name}</option>)}</select> : null}
            <textarea name="description" placeholder="Notes about the requirement" className={fieldClass} />
            <SubmitButton>Add lead</SubmitButton>
          </form>
        </Panel>
      ) : null}
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="My follow-ups" meta="Open first">
        <ul className="divide-y divide-slate-100">
          {followUps.length ? [...followUps].sort((a, b) => Number(a.status === "done") - Number(b.status === "done")).map((item) => {
            const late = item.status !== "done" && item.follow_up_date < today;
            return (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3 text-sm">
                <div className="min-w-0"><p className="font-medium">{one(item.leads)?.customer_name ?? "Lead"}</p><p className={`text-xs ${late ? "font-semibold text-red-600" : "text-slate-500"}`}>{formatDate(item.follow_up_date)}{late ? " · overdue" : ""}{item.notes ? ` · ${item.notes}` : ""}</p></div>
                {item.status === "done" ? <Badge value="done" /> : canEdit ? <form action={completeFollowUp}><input type="hidden" name="follow_up_id" value={item.id} /><button className="rounded-md border border-emerald-200 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50">Mark done</button></form> : <Badge value="open" />}
              </li>
            );
          }) : <li className="py-6 text-center text-sm text-slate-500">No follow-ups scheduled.</li>}
        </ul>
        {canCreate && leads.length ? (
          <form action={createFollowUp} className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <select required name="lead_id" className={fieldClass} defaultValue=""><option value="">Choose lead</option>{open.map((lead) => <option key={lead.id} value={lead.id}>{lead.customer_name}</option>)}</select>
            <input required name="follow_up_date" type="date" defaultValue={today} className={fieldClass} />
            <input name="notes" placeholder="What to discuss" className={`${fieldClass} sm:col-span-2`} />
            <button className="btn-dark sm:col-span-2">Schedule follow-up</button>
          </form>
        ) : null}
      </Panel>

      <Panel title="Customers" meta={`${customers.length} saved`}>
        <DataTable headers={["Name", "Company", "Contact"]} empty="No customers yet." rows={customers.map((customer) => [<span key="n" className="font-medium">{customer.name}</span>, customer.company_name || "—", [customer.phone, customer.email].filter(Boolean).join(" · ") || "—"])} />
        {canCreate ? (
          <form action={createCustomer} className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2">
            <input required name="name" placeholder="Customer name *" className={fieldClass} />
            <input name="company_name" placeholder="Company" className={fieldClass} />
            <input name="phone" type="tel" placeholder="Phone" className={fieldClass} />
            <input name="email" type="email" placeholder="Email" className={fieldClass} />
            <input name="address" placeholder="Address" className={`${fieldClass} sm:col-span-2`} />
            <button className="btn-dark sm:col-span-2">Add customer</button>
          </form>
        ) : null}
      </Panel>
    </div>
  </>;
}

/* ================= FINANCE ================= */
async function Finance({ access, canCreate }: { access: Access; canCreate: boolean }) {
  const { supabase } = access;
  const today = todayIST();
  const [invoiceResult, paymentResult, customerResult, projectResult, expenseResult] = await Promise.all([
    supabase.from("invoices").select("id, invoice_number, amount, tax, due_date, status, created_at, customers(name), projects(name)").order("created_at", { ascending: false }).limit(200),
    supabase.from("payments").select("id, invoice_id, amount, payment_date, payment_method, reference").order("payment_date", { ascending: false }),
    supabase.from("customers").select("id, name").order("name"),
    supabase.from("projects").select("id, name").order("name"),
    supabase.from("expenses").select("id, category, description, amount, expense_date, projects(name)").gte("expense_date", monthStartIST()).order("expense_date", { ascending: false }),
  ]);
  if (isMissingTable(invoiceResult.error) || isMissingTable(paymentResult.error)) return <MigrationNotice tables="invoices / payments" />;

  const invoices = invoiceResult.data ?? [];
  const payments = paymentResult.data ?? [];
  const paidBy = new Map<string, number>();
  payments.forEach((payment) => paidBy.set(payment.invoice_id, (paidBy.get(payment.invoice_id) ?? 0) + Number(payment.amount)));
  const totalOf = (invoice: { amount: number; tax: number | null }) => Number(invoice.amount) + Number(invoice.tax ?? 0);
  const invoiced = invoices.reduce((sum, invoice) => sum + totalOf(invoice), 0);
  const received = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const expenses = expenseResult.data ?? [];
  const invoiceNumber = (id: string) => invoices.find((invoice) => invoice.id === id)?.invoice_number ?? "—";
  const suggested = `INV-${today.slice(0, 7).replace("-", "")}-${String(invoices.length + 1).padStart(3, "0")}`;
  const unpaid = invoices.filter((invoice) => invoice.status !== "paid");

  return <>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard title="Total invoiced" value={money(invoiced)} />
      <StatCard title="Received" value={money(received)} />
      <StatCard title="Outstanding" value={money(Math.max(invoiced - received, 0))} hint={`${unpaid.length} invoice(s) open`} />
      <StatCard title="Expenses this month" value={money(expenses.reduce((sum, expense) => sum + Number(expense.amount), 0))} />
    </div>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel title="Invoices" meta={`${invoices.length} total`}>
        <DataTable headers={["Invoice", "Customer / project", "Total", "Paid", "Due", "Status"]} empty="No invoices yet."
          rows={invoices.map((invoice) => {
            const overdue = invoice.status !== "paid" && invoice.due_date && invoice.due_date < today;
            return [
              <span key="n" className="font-mono text-xs font-semibold">{invoice.invoice_number}</span>,
              <div key="c"><p>{one(invoice.customers)?.name ?? "—"}</p><p className="text-xs text-slate-500">{one(invoice.projects)?.name ?? ""}</p></div>,
              money(totalOf(invoice)), money(paidBy.get(invoice.id) ?? 0), formatDate(invoice.due_date),
              <Badge key="s" value={overdue ? "overdue" : invoice.status} />,
            ];
          })} />
      </Panel>
      {canCreate ? (
        <div className="space-y-6">
          <Panel title="New invoice">
            <form action={createInvoice} className="space-y-3">
              <input required name="invoice_number" defaultValue={suggested} placeholder="Invoice number" className={fieldClass} />
              <div className="grid grid-cols-2 gap-2"><input required name="amount" type="number" min="0" step="0.01" placeholder="Amount ₹ *" className={fieldClass} /><input name="tax" type="number" min="0" step="0.01" placeholder="Tax / GST ₹" className={fieldClass} /></div>
              <label className="block text-xs font-medium text-slate-500">Due date<input name="due_date" type="date" className={`${fieldClass} mt-1`} /></label>
              <select name="customer_id" className={fieldClass} defaultValue=""><option value="">Customer (optional)</option>{(customerResult.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              <select name="project_id" className={fieldClass} defaultValue=""><option value="">Project (optional)</option>{(projectResult.data ?? []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              <SubmitButton>Create invoice</SubmitButton>
            </form>
          </Panel>
          <Panel title="Record payment">
            {unpaid.length ? (
              <form action={recordPayment} className="space-y-3">
                <select required name="invoice_id" className={fieldClass} defaultValue=""><option value="">Choose invoice</option>{unpaid.map((invoice) => <option key={invoice.id} value={invoice.id}>{invoice.invoice_number} · due {money(totalOf(invoice) - (paidBy.get(invoice.id) ?? 0))}</option>)}</select>
                <div className="grid grid-cols-2 gap-2"><input required name="amount" type="number" min="1" step="0.01" placeholder="Amount ₹ *" className={fieldClass} /><input name="payment_date" type="date" defaultValue={today} className={fieldClass} /></div>
                <div className="grid grid-cols-2 gap-2"><select name="payment_method" className={fieldClass} defaultValue="UPI">{["UPI", "Bank transfer", "Cash", "Cheque", "Card"].map((item) => <option key={item}>{item}</option>)}</select><input name="reference" placeholder="Ref / UTR no." className={fieldClass} /></div>
                <button className="btn-dark w-full">Save payment</button>
              </form>
            ) : <p className="rounded-lg border border-dashed p-4 text-center text-sm text-slate-500">All invoices are fully paid.</p>}
          </Panel>
        </div>
      ) : null}
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Recent payments" meta="Latest 20">
        <DataTable headers={["Date", "Invoice", "Method", "Amount"]} empty="No payments recorded." rows={payments.slice(0, 20).map((payment) => [formatDate(payment.payment_date), <span key="i" className="font-mono text-xs">{invoiceNumber(payment.invoice_id)}</span>, [payment.payment_method, payment.reference].filter(Boolean).join(" · ") || "—", <span key="a" className="font-semibold text-emerald-700">{money(Number(payment.amount))}</span>])} />
      </Panel>
      <Panel title="Site expenses this month" meta={`${expenses.length} entries`}>
        <DataTable headers={["Date", "Project", "Category", "Amount"]} empty="No expenses this month." rows={expenses.slice(0, 20).map((expense) => [formatDate(expense.expense_date), one(expense.projects)?.name ?? "—", <span key="c" className="capitalize">{expense.category}</span>, money(Number(expense.amount))])} />
      </Panel>
    </div>
  </>;
}

/* ================= PROCUREMENT ================= */
async function Procurement({ access, canCreate, canEdit }: { access: Access; canCreate: boolean; canEdit: boolean }) {
  const { supabase } = access;
  const [supplierResult, requestResult] = await Promise.all([
    supabase.from("suppliers").select("id, name, company, phone, email, gst_number").order("name"),
    supabase.from("material_requests").select("id, material, quantity, unit, required_date, status, priority, notes, created_at, projects(name)").order("created_at", { ascending: false }).limit(200),
  ]);
  if (isMissingTable(supplierResult.error) || isMissingTable(requestResult.error)) return <MigrationNotice tables="suppliers / material_requests" />;
  const suppliers = supplierResult.data ?? [];
  const requests = requestResult.data ?? [];
  const today = todayIST();

  return <>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {(["pending", "approved", "ordered", "received"] as const).map((status) => <StatCard key={status} title={`${label(status)[0].toUpperCase()}${label(status).slice(1)} requests`} value={requests.filter((request) => request.status === status).length} />)}
    </div>
    <Panel title="Material requests" meta="From all sites">
      <DataTable headers={["Material", "Site", "Needed by", "Status", canEdit ? "Update" : "Requested"]} empty="No material requests yet. Site managers add them from their site workspace."
        rows={requests.map((request) => {
          const late = request.required_date && request.required_date < today && !["received", "rejected"].includes(request.status);
          return [
            <div key="m"><p className="font-medium">{request.material}</p><p className="text-xs text-slate-500">{Number(request.quantity)} {request.unit}{request.notes ? ` · ${request.notes}` : ""}</p></div>,
            one(request.projects)?.name ?? "—",
            <span key="d" className={late ? "font-semibold text-red-600" : ""}>{formatDate(request.required_date)}</span>,
            <Badge key="s" value={request.status} />,
            canEdit ? <StatusForm key="u" action={updateMaterialStatus} hidden={{ request_id: request.id }} options={materialStatuses} current={request.status} /> : formatDate(request.created_at),
          ];
        })} />
    </Panel>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel title="Suppliers" meta={`${suppliers.length} saved`}>
        <DataTable headers={["Supplier", "Contact", "GST"]} empty="No suppliers yet." rows={suppliers.map((supplier) => [<div key="s"><p className="font-medium">{supplier.name}</p><p className="text-xs text-slate-500">{supplier.company ?? ""}</p></div>, [supplier.phone, supplier.email].filter(Boolean).join(" · ") || "—", <span key="g" className="font-mono text-xs">{supplier.gst_number || "—"}</span>])} />
      </Panel>
      {canCreate ? (
        <Panel title="Add supplier" className="h-fit">
          <form action={createSupplier} className="space-y-3">
            <input required name="name" placeholder="Supplier name *" className={fieldClass} />
            <input name="company" placeholder="Company / shop" className={fieldClass} />
            <div className="grid grid-cols-2 gap-2"><input name="phone" type="tel" placeholder="Phone" className={fieldClass} /><input name="email" type="email" placeholder="Email" className={fieldClass} /></div>
            <input name="gst_number" placeholder="GST number" className={fieldClass} />
            <input name="address" placeholder="Address" className={fieldClass} />
            <SubmitButton>Add supplier</SubmitButton>
          </form>
        </Panel>
      ) : null}
    </div>
  </>;
}

/* ================= WORKFORCE ================= */
async function Workforce({ access, canCreate }: { access: Access; canCreate: boolean }) {
  const { supabase } = access;
  const [workerResult, attendanceResult, advanceResult, salaryResult] = await Promise.all([
    supabase.from("profiles").select("id, full_name, phone, is_active").eq("role", "worker").order("full_name"),
    supabase.from("attendance").select("attendance_date, status, overtime_hours, profiles(full_name), projects(name)").order("attendance_date", { ascending: false }).limit(100),
    supabase.from("advances").select("id, amount, advance_date, reason, worker:profiles!advances_worker_id_fkey(full_name), projects(name)").order("advance_date", { ascending: false }).limit(50),
    supabase.from("worker_salary_summary").select("worker_id, full_name, project_id, days_worked, gross_salary, advances_taken"),
  ]);
  const workers = workerResult.data ?? [];
  const attendance = attendanceResult.data ?? [];
  const today = todayIST();
  const todays = attendance.filter((row) => row.attendance_date === today);
  // The summary view repeats a worker's total advances on every project row, so total per worker first.
  const salaryByWorker = new Map<string, { name: string; days: number; gross: number; advances: number }>();
  (salaryResult.data ?? []).forEach((row) => {
    const current = salaryByWorker.get(row.worker_id) ?? { name: row.full_name, days: 0, gross: 0, advances: Number(row.advances_taken ?? 0) };
    current.days += Number(row.days_worked ?? 0); current.gross += Number(row.gross_salary ?? 0);
    salaryByWorker.set(row.worker_id, current);
  });
  const salaries = [...salaryByWorker.values()].filter((row) => row.days || row.gross || row.advances);

  return <>
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard title="Active workers" value={workers.filter((worker) => worker.is_active).length} />
      <StatCard title="Present today" value={todays.filter((row) => row.status === "present" || row.status === "half_day").length} hint={formatDate(today)} />
      <StatCard title="Advances (recent 50)" value={money((advanceResult.data ?? []).reduce((sum, row) => sum + Number(row.amount), 0))} />
      <StatCard title="Net salary payable" value={money(salaries.reduce((sum, row) => sum + row.gross - row.advances, 0))} />
    </div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Panel title="Salary summary" meta="All projects">
        <DataTable headers={["Worker", "Days", "Gross", "Advances", "Net payable"]} empty="No salary data yet." rows={salaries.map((row) => [<span key="n" className="font-medium">{row.name}</span>, row.days, money(row.gross), money(row.advances), <span key="p" className="font-semibold">{money(row.gross - row.advances)}</span>])} />
      </Panel>
      {canCreate ? (
        <Panel title="Give advance" className="h-fit">
          <form action={createAdvance} className="space-y-3">
            <select required name="worker_id" className={fieldClass} defaultValue=""><option value="">Choose worker</option>{workers.filter((worker) => worker.is_active).map((worker) => <option key={worker.id} value={worker.id}>{worker.full_name}</option>)}</select>
            <div className="grid grid-cols-2 gap-2"><input required name="amount" type="number" min="1" placeholder="Amount ₹ *" className={fieldClass} /><input required name="advance_date" type="date" defaultValue={today} className={fieldClass} /></div>
            <input name="reason" placeholder="Reason" className={fieldClass} />
            <SubmitButton>Record advance</SubmitButton>
          </form>
        </Panel>
      ) : null}
    </div>
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Recent attendance" meta="Latest 100">
        <DataTable headers={["Date", "Worker", "Site", "Status"]} empty="No attendance yet." rows={attendance.map((row) => [formatDate(row.attendance_date), one(row.profiles)?.full_name ?? "Worker", one(row.projects)?.name ?? "—", <Badge key="s" value={row.status} />])} />
      </Panel>
      <Panel title="Recent advances" meta="Latest 50">
        <DataTable headers={["Date", "Worker", "Reason", "Amount"]} empty="No advances yet." rows={(advanceResult.data ?? []).map((row) => [formatDate(row.advance_date), one(row.worker)?.full_name ?? "Worker", row.reason || "—", money(Number(row.amount))])} />
      </Panel>
    </div>
    <Panel title="Workers" meta={`${workers.length} accounts`}>
      <DataTable headers={["Name", "Phone", "Status"]} empty="No workers yet." rows={workers.map((worker) => [<span key="n" className="font-medium">{worker.full_name}</span>, worker.phone || "—", <span key="s" className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${worker.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{worker.is_active ? "Active" : "Inactive"}</span>])} />
    </Panel>
  </>;
}
