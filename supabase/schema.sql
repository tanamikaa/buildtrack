-- BuildTrack schema. Run this once in a NEW Supabase project's SQL Editor.
create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'manager', 'sales_manager', 'sales_executive', 'project_manager', 'site_manager', 'finance_manager', 'purchase_manager', 'hr_manager', 'worker');
create type public.project_status as enum ('planning', 'active', 'completed', 'paused');
create type public.assignment_status as enum ('active', 'completed');
create type public.attendance_status as enum ('present', 'absent', 'half_day', 'leave');
create type public.expense_category as enum ('materials', 'labour', 'equipment', 'transport', 'food', 'electricity', 'water', 'miscellaneous');

create table public.role_permissions (
  role public.app_role not null,
  module text not null,
  action text not null check (action in ('view','create','edit','delete','approve')),
  primary key(role, module, action)
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade, full_name text not null, email text not null, phone text,
  role public.app_role not null default 'worker', avatar_url text, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(), name text not null, description text, client_name text, location text,
  start_date date, expected_end_date date, status public.project_status not null default 'planning', budget numeric(12,2) not null default 0 check (budget >= 0),
  manager_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.worker_assignments (
  id uuid primary key default gen_random_uuid(), worker_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, assigned_date date not null default current_date, end_date date,
  daily_wage numeric(12,2) not null check (daily_wage >= 0), status public.assignment_status not null default 'active',
  created_at timestamptz not null default now(), unique(worker_id, project_id, assigned_date)
);
create table public.attendance (
  id uuid primary key default gen_random_uuid(), worker_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade, attendance_date date not null,
  status public.attendance_status not null default 'present', overtime_hours numeric(5,2) not null default 0 check (overtime_hours >= 0), notes text,
  created_at timestamptz not null default now(), unique(worker_id, project_id, attendance_date)
);
create table public.advances (
  id uuid primary key default gen_random_uuid(), worker_id uuid not null references public.profiles(id) on delete restrict,
  project_id uuid references public.projects(id) on delete set null, amount numeric(12,2) not null check (amount > 0), advance_date date not null default current_date,
  reason text, notes text, created_by uuid not null references public.profiles(id), created_at timestamptz not null default now()
);
create table public.expenses (
  id uuid primary key default gen_random_uuid(), project_id uuid references public.projects(id) on delete set null,
  category public.expense_category not null, description text, amount numeric(12,2) not null check (amount > 0), expense_date date not null default current_date,
  receipt_path text, created_by uuid not null references public.profiles(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index assignments_worker_idx on public.worker_assignments(worker_id); create index assignments_project_idx on public.worker_assignments(project_id);
create index attendance_worker_date_idx on public.attendance(worker_id, attendance_date); create index expenses_project_date_idx on public.expenses(project_id, expense_date); create index advances_worker_date_idx on public.advances(worker_id, advance_date);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
create trigger profiles_updated before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger projects_updated before update on public.projects for each row execute procedure public.set_updated_at();
create trigger expenses_updated before update on public.expenses for each row execute procedure public.set_updated_at();
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id, full_name, email, phone) values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'New worker'), new.email, new.raw_user_meta_data ->> 'phone'); return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.current_role() returns public.app_role language sql stable security definer set search_path = public as $$ select role from public.profiles where id = auth.uid() $$;
create or replace function public.is_management() returns boolean language sql stable security definer set search_path = public as $$ select public.current_role() in ('admin', 'manager') $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select public.current_role() = 'admin' $$;
create or replace function public.manages_project(target_project_id uuid) returns boolean language sql stable security definer set search_path = public as $$ select public.is_admin() or exists (select 1 from public.projects where id = target_project_id and manager_id = auth.uid()) $$;
create or replace function public.has_permission(target_module text, target_action text) returns boolean language sql stable security definer set search_path = public as $$ select public.is_admin() or exists (select 1 from public.role_permissions where role = public.current_role() and module = target_module and action = target_action) $$;
insert into public.role_permissions(role, module, action) values
  ('manager','projects','view'),('manager','projects','edit'),('manager','operations','view'),('manager','operations','create'),('manager','operations','edit'),('manager','operations','delete'),('manager','operations','approve'),('manager','finance','view'),('manager','finance','create'),('manager','finance','edit'),('manager','finance','delete'),('manager','finance','approve'),('manager','workforce','view'),('manager','workforce','create'),('manager','workforce','edit'),('manager','workforce','delete'),('manager','workforce','approve'),
  ('sales_manager','sales','view'),('sales_manager','sales','create'),('sales_manager','sales','edit'),('sales_manager','sales','delete'),('sales_manager','sales','approve'),('sales_executive','sales','view'),('sales_executive','sales','create'),('sales_executive','sales','edit'),
  ('project_manager','projects','view'),('project_manager','projects','edit'),('project_manager','operations','view'),('project_manager','operations','create'),('project_manager','operations','edit'),('project_manager','operations','delete'),('project_manager','operations','approve'),('site_manager','projects','view'),('site_manager','operations','view'),('site_manager','operations','create'),('site_manager','operations','edit'),
  ('finance_manager','finance','view'),('finance_manager','finance','create'),('finance_manager','finance','edit'),('finance_manager','finance','delete'),('finance_manager','finance','approve'),('purchase_manager','procurement','view'),('purchase_manager','procurement','create'),('purchase_manager','procurement','edit'),('purchase_manager','procurement','delete'),('purchase_manager','procurement','approve'),('hr_manager','workforce','view'),('hr_manager','workforce','create'),('hr_manager','workforce','edit'),('hr_manager','workforce','delete'),('hr_manager','workforce','approve')
on conflict do nothing;
create view public.worker_salary_summary with (security_invoker = true) as
select p.id worker_id, p.full_name, a.project_id, count(at.id) filter (where at.status in ('present','half_day'))::int days_worked,
  coalesce(sum(case when at.status = 'present' then a.daily_wage when at.status = 'half_day' then a.daily_wage / 2 else 0 end), 0) + coalesce(sum(at.overtime_hours * a.daily_wage / 8), 0) gross_salary,
  coalesce((select sum(ad.amount) from public.advances ad where ad.worker_id = p.id), 0) advances_taken
from public.profiles p left join public.worker_assignments a on a.worker_id = p.id and a.status = 'active'
left join public.attendance at on at.worker_id = p.id and at.project_id = a.project_id group by p.id, p.full_name, a.project_id, a.daily_wage;

alter table public.profiles enable row level security; alter table public.projects enable row level security; alter table public.worker_assignments enable row level security;
alter table public.attendance enable row level security; alter table public.advances enable row level security; alter table public.expenses enable row level security; alter table public.role_permissions enable row level security;
create policy "profiles_select" on public.profiles for select using (id = auth.uid() or public.is_admin() or (role = 'worker' and (public.has_permission('operations','view') or public.has_permission('workforce','view') or public.has_permission('finance','view'))));
create policy "admin_profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin_projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "permission_projects_select" on public.projects for select using (public.has_permission('projects','view') and manager_id = auth.uid());
create policy "permission_projects_update" on public.projects for update using (public.has_permission('projects','edit') and manager_id = auth.uid()) with check (public.has_permission('projects','edit') and manager_id = auth.uid());
create policy "assignments_select" on public.worker_assignments for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('workforce','view') or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "assignments_insert" on public.worker_assignments for insert with check (public.is_admin() or public.has_permission('workforce','create') or (public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "assignments_update" on public.worker_assignments for update using (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "assignments_delete" on public.worker_assignments for delete using (public.is_admin() or public.has_permission('workforce','delete') or (public.has_permission('operations','delete') and public.manages_project(project_id)));
create policy "attendance_select" on public.attendance for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('workforce','view') or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "attendance_insert" on public.attendance for insert with check (public.is_admin() or public.has_permission('workforce','create') or (public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "attendance_update" on public.attendance for update using (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "attendance_delete" on public.attendance for delete using (public.is_admin() or public.has_permission('workforce','delete') or (public.has_permission('operations','delete') and public.manages_project(project_id)));
create policy "advances_select" on public.advances for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('finance','view') or public.has_permission('workforce','view') or (project_id is not null and public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "advances_insert" on public.advances for insert with check (public.is_admin() or public.has_permission('finance','create') or public.has_permission('workforce','create') or (project_id is not null and public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "advances_update" on public.advances for update using (public.is_admin() or public.has_permission('finance','edit') or public.has_permission('workforce','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('finance','edit') or public.has_permission('workforce','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "advances_delete" on public.advances for delete using (public.is_admin() or public.has_permission('finance','delete') or public.has_permission('workforce','delete') or (project_id is not null and public.has_permission('operations','delete') and public.manages_project(project_id)));
create policy "expenses_select" on public.expenses for select using (public.is_admin() or public.has_permission('finance','view') or (project_id is not null and public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "expenses_insert" on public.expenses for insert with check (public.is_admin() or public.has_permission('finance','create') or (project_id is not null and public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "expenses_update" on public.expenses for update using (public.is_admin() or public.has_permission('finance','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('finance','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "expenses_delete" on public.expenses for delete using (public.is_admin() or public.has_permission('finance','delete') or (project_id is not null and public.has_permission('operations','delete') and public.manages_project(project_id)));
create policy "role_permissions_select" on public.role_permissions for select using (public.is_admin() or role = public.current_role());
create policy "role_permissions_admin" on public.role_permissions for all using (public.is_admin()) with check (public.is_admin());

-- Create a PRIVATE Storage bucket named receipts in Storage, then run these policies.
create policy "permission_receipts_read" on storage.objects for select to authenticated using (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project((split_part(name, '/', 1))::uuid))));
create policy "permission_receipts_write" on storage.objects for insert to authenticated with check (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','create') or (public.has_permission('operations','create') and public.manages_project((split_part(name, '/', 1))::uuid))));
create policy "permission_receipts_delete" on storage.objects for delete to authenticated using (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','delete') or (public.has_permission('operations','delete') and public.manages_project((split_part(name, '/', 1))::uuid))));
