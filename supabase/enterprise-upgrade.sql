-- BuildTrack enterprise upgrade. Run AFTER migrate-from-starter.sql or schema.sql.
-- This migration is additive: existing workers, assignments, attendance, advances, expenses and projects are retained.
-- Run enterprise-roles.sql first in a separate successful query.
alter table public.projects add column if not exists manager_id uuid references public.profiles(id) on delete set null;
create index if not exists projects_manager_idx on public.projects(manager_id);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role() = 'admin'
$$;
create or replace function public.manages_project(target_project_id uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.projects where id = target_project_id and manager_id = auth.uid())
$$;
alter table public.profiles add column if not exists department text;
alter table public.profiles add column if not exists emergency_contact text;
alter table public.profiles add column if not exists joining_date date;
alter table public.profiles add column if not exists skill_trade text;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(), name text not null, phone text, email text, address text, company_name text, notes text,
  assigned_salesperson uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(), customer_name text not null, phone text, email text, source text, property_type text, location text,
  estimated_budget numeric(12,2), description text, assigned_to uuid references public.profiles(id) on delete set null,
  status text not null default 'new' check (status in ('new','contacted','site_visit','estimate','quotation','negotiation','won','lost')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(), lead_id uuid not null references public.leads(id) on delete cascade, assigned_to uuid references public.profiles(id) on delete set null,
  follow_up_date date not null, notes text, status text not null default 'open', next_follow_up_date date, created_at timestamptz not null default now()
);
create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade, title text not null, description text,
  assigned_to uuid references public.profiles(id) on delete set null, priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  status text not null default 'todo' check (status in ('todo','in_progress','blocked','completed')), start_date date, due_date date, completed_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.daily_logs (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade, created_by uuid not null references public.profiles(id),
  log_date date not null default current_date, summary text not null, work_completed text, issues text, materials_used text, worker_count integer check (worker_count >= 0), weather text, notes text,
  created_at timestamptz not null default now(), unique(project_id, log_date)
);
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(), name text not null, company text, phone text, email text, address text, gst_number text, notes text, created_at timestamptz not null default now()
);
create table if not exists public.material_requests (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects(id) on delete cascade, requested_by uuid not null references public.profiles(id),
  material text not null, quantity numeric(12,2) not null check (quantity > 0), unit text not null, required_date date, priority text not null default 'medium', notes text,
  status text not null default 'pending' check (status in ('pending','approved','ordered','received','rejected')), created_at timestamptz not null default now()
);
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(), customer_id uuid references public.customers(id) on delete set null, project_id uuid references public.projects(id) on delete set null,
  invoice_number text not null unique, amount numeric(12,2) not null check (amount >= 0), tax numeric(12,2) not null default 0, due_date date, status text not null default 'unpaid' check (status in ('unpaid','partial','paid','overdue')), created_at timestamptz not null default now()
);
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(), invoice_id uuid not null references public.invoices(id) on delete cascade, amount numeric(12,2) not null check (amount > 0),
  payment_date date not null default current_date, payment_method text, reference text, notes text, created_at timestamptz not null default now()
);
create table if not exists public.approvals (
  id uuid primary key default gen_random_uuid(), module text not null, record_id uuid not null, requested_by uuid not null references public.profiles(id),
  status text not null default 'pending' check (status in ('pending','approved','rejected')), approved_by uuid references public.profiles(id), approved_at timestamptz, rejection_reason text, created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade, title text not null, body text, link text, read_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(), user_id uuid references public.profiles(id) on delete set null, action text not null, module text not null, record_id uuid, old_data jsonb, new_data jsonb, created_at timestamptz not null default now()
);
create index if not exists leads_assigned_idx on public.leads(assigned_to, status); create index if not exists tasks_project_idx on public.project_tasks(project_id, status);
create index if not exists notifications_user_idx on public.notifications(user_id, read_at); create index if not exists approvals_status_idx on public.approvals(status);

-- Database permission helper. Admin is unrestricted; every other role must be explicitly granted access by policy.
create table if not exists public.role_permissions (role public.app_role not null, module text not null, action text not null check (action in ('view','create','edit','delete','approve')), primary key(role, module, action));
insert into public.role_permissions(role, module, action) values
 ('sales_manager','sales','view'),('sales_manager','sales','create'),('sales_manager','sales','edit'),
 ('sales_executive','sales','view'),('sales_executive','sales','create'),('sales_executive','sales','edit'),
 ('project_manager','projects','view'),('project_manager','projects','edit'),('project_manager','operations','view'),('project_manager','operations','create'),('project_manager','operations','edit'),
 ('site_manager','projects','view'),('site_manager','operations','view'),('site_manager','operations','create'),('site_manager','operations','edit'),
 ('finance_manager','finance','view'),('finance_manager','finance','create'),('finance_manager','finance','edit'),
 ('purchase_manager','procurement','view'),('purchase_manager','procurement','create'),('purchase_manager','procurement','edit'),
 ('hr_manager','workforce','view'),('hr_manager','workforce','create'),('hr_manager','workforce','edit') on conflict do nothing;
create or replace function public.has_permission(target_module text, target_action text) returns boolean language sql stable security definer set search_path = public as $$
 select public.current_role() = 'admin' or exists (select 1 from public.role_permissions rp where rp.role = public.current_role() and rp.module = target_module and rp.action = target_action)
$$;

alter table public.customers enable row level security; alter table public.leads enable row level security; alter table public.follow_ups enable row level security;
alter table public.project_tasks enable row level security; alter table public.daily_logs enable row level security; alter table public.suppliers enable row level security;
alter table public.material_requests enable row level security; alter table public.invoices enable row level security; alter table public.payments enable row level security;
alter table public.approvals enable row level security; alter table public.notifications enable row level security; alter table public.audit_logs enable row level security;
drop policy if exists "sales_customers" on public.customers;
drop policy if exists "sales_leads" on public.leads;
drop policy if exists "sales_followups" on public.follow_ups;
drop policy if exists "project_tasks_policy" on public.project_tasks;
drop policy if exists "daily_logs_policy" on public.daily_logs;
drop policy if exists "procurement_suppliers" on public.suppliers;
drop policy if exists "procurement_requests" on public.material_requests;
drop policy if exists "finance_invoices" on public.invoices;
drop policy if exists "finance_payments" on public.payments;
drop policy if exists "admin_approvals" on public.approvals;
drop policy if exists "own_notifications" on public.notifications;
drop policy if exists "admin_audit_logs" on public.audit_logs;
create policy "sales_customers" on public.customers for all using (public.has_permission('sales','view')) with check (public.has_permission('sales','create') or public.has_permission('sales','edit'));
create policy "sales_leads" on public.leads for all using (public.has_permission('sales','view') and (assigned_to = auth.uid() or public.current_role() in ('admin','sales_manager'))) with check (public.has_permission('sales','create') or public.has_permission('sales','edit'));
create policy "sales_followups" on public.follow_ups for all using (public.has_permission('sales','view') and assigned_to = auth.uid()) with check (public.has_permission('sales','create') or public.has_permission('sales','edit'));
create policy "project_tasks_policy" on public.project_tasks for all using (public.manages_project(project_id)) with check (public.manages_project(project_id));
create policy "daily_logs_policy" on public.daily_logs for all using (public.manages_project(project_id)) with check (public.manages_project(project_id));
create policy "procurement_suppliers" on public.suppliers for all using (public.has_permission('procurement','view')) with check (public.has_permission('procurement','create') or public.has_permission('procurement','edit'));
create policy "procurement_requests" on public.material_requests for all using (public.manages_project(project_id) or public.has_permission('procurement','view')) with check (public.manages_project(project_id) or public.has_permission('procurement','create'));
create policy "finance_invoices" on public.invoices for all using (public.has_permission('finance','view')) with check (public.has_permission('finance','create') or public.has_permission('finance','edit'));
create policy "finance_payments" on public.payments for all using (public.has_permission('finance','view')) with check (public.has_permission('finance','create') or public.has_permission('finance','edit'));
create policy "admin_approvals" on public.approvals for all using (public.current_role() = 'admin' or requested_by = auth.uid()) with check (requested_by = auth.uid() or public.current_role() = 'admin');
create policy "own_notifications" on public.notifications for select using (user_id = auth.uid());
create policy "admin_audit_logs" on public.audit_logs for select using (public.current_role() = 'admin');
