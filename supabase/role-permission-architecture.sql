-- BuildTrack role and permission architecture.
-- Run enterprise-roles.sql first when upgrading a database whose app_role enum has only admin/manager/worker.

create table if not exists public.role_permissions (
  role public.app_role not null,
  module text not null,
  action text not null check (action in ('view','create','edit','delete','approve')),
  primary key(role, module, action)
);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role() = 'admin'
$$;

create or replace function public.has_permission(target_module text, target_action text) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.role_permissions
    where role = public.current_role() and module = target_module and action = target_action
  )
$$;

create or replace function public.manages_project(target_project_id uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.projects where id = target_project_id and manager_id = auth.uid()
  )
$$;

delete from public.role_permissions where role <> 'admin';
insert into public.role_permissions(role, module, action) values
  ('manager','projects','view'),('manager','projects','edit'),
  ('manager','operations','view'),('manager','operations','create'),('manager','operations','edit'),('manager','operations','delete'),('manager','operations','approve'),
  ('manager','finance','view'),('manager','finance','create'),('manager','finance','edit'),('manager','finance','delete'),('manager','finance','approve'),
  ('manager','workforce','view'),('manager','workforce','create'),('manager','workforce','edit'),('manager','workforce','delete'),('manager','workforce','approve'),
  ('sales_manager','sales','view'),('sales_manager','sales','create'),('sales_manager','sales','edit'),('sales_manager','sales','delete'),('sales_manager','sales','approve'),
  ('sales_executive','sales','view'),('sales_executive','sales','create'),('sales_executive','sales','edit'),
  ('project_manager','projects','view'),('project_manager','projects','edit'),
  ('project_manager','operations','view'),('project_manager','operations','create'),('project_manager','operations','edit'),('project_manager','operations','delete'),('project_manager','operations','approve'),
  ('site_manager','projects','view'),
  ('site_manager','operations','view'),('site_manager','operations','create'),('site_manager','operations','edit'),
  ('finance_manager','finance','view'),('finance_manager','finance','create'),('finance_manager','finance','edit'),('finance_manager','finance','delete'),('finance_manager','finance','approve'),
  ('purchase_manager','procurement','view'),('purchase_manager','procurement','create'),('purchase_manager','procurement','edit'),('purchase_manager','procurement','delete'),('purchase_manager','procurement','approve'),
  ('hr_manager','workforce','view'),('hr_manager','workforce','create'),('hr_manager','workforce','edit'),('hr_manager','workforce','delete'),('hr_manager','workforce','approve')
on conflict do nothing;

alter table public.role_permissions enable row level security;

drop policy if exists "role_permissions_select" on public.role_permissions;
drop policy if exists "role_permissions_admin" on public.role_permissions;
create policy "role_permissions_select" on public.role_permissions for select using (public.is_admin() or role = public.current_role());
create policy "role_permissions_admin" on public.role_permissions for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "admin_profiles" on public.profiles;
drop policy if exists "manager_workers" on public.profiles;
create policy "profiles_select" on public.profiles for select using (
  id = auth.uid() or public.is_admin() or
  (role = 'worker' and (public.has_permission('operations','view') or public.has_permission('workforce','view') or public.has_permission('finance','view')))
);
create policy "admin_profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "management_projects" on public.projects;
drop policy if exists "admin_projects" on public.projects;
drop policy if exists "manager_assigned_projects" on public.projects;
drop policy if exists "manager_updates_assigned_projects" on public.projects;
create policy "admin_projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "permission_projects_select" on public.projects for select using (public.has_permission('projects','view') and public.manages_project(id));
create policy "permission_projects_update" on public.projects for update using (public.has_permission('projects','edit') and public.manages_project(id)) with check (public.has_permission('projects','edit') and public.manages_project(id));
create policy "permission_projects_delete" on public.projects for delete using (public.has_permission('projects','delete') and public.manages_project(id));

drop policy if exists "assignments_select" on public.worker_assignments;
drop policy if exists "management_assignments" on public.worker_assignments;
drop policy if exists "admin_assignments" on public.worker_assignments;
drop policy if exists "manager_assignments" on public.worker_assignments;
create policy "assignments_select" on public.worker_assignments for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('workforce','view') or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "assignments_insert" on public.worker_assignments for insert with check (public.is_admin() or public.has_permission('workforce','create') or (public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "assignments_update" on public.worker_assignments for update using (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "assignments_delete" on public.worker_assignments for delete using (public.is_admin() or public.has_permission('workforce','delete') or (public.has_permission('operations','delete') and public.manages_project(project_id)));

drop policy if exists "attendance_select" on public.attendance;
drop policy if exists "management_attendance" on public.attendance;
drop policy if exists "admin_attendance" on public.attendance;
drop policy if exists "manager_attendance" on public.attendance;
create policy "attendance_select" on public.attendance for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('workforce','view') or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "attendance_insert" on public.attendance for insert with check (public.is_admin() or public.has_permission('workforce','create') or (public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "attendance_update" on public.attendance for update using (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('workforce','edit') or (public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "attendance_delete" on public.attendance for delete using (public.is_admin() or public.has_permission('workforce','delete') or (public.has_permission('operations','delete') and public.manages_project(project_id)));

drop policy if exists "advances_select" on public.advances;
drop policy if exists "management_advances" on public.advances;
drop policy if exists "admin_advances" on public.advances;
drop policy if exists "manager_advances" on public.advances;
create policy "advances_select" on public.advances for select using (worker_id = auth.uid() or public.is_admin() or public.has_permission('finance','view') or public.has_permission('workforce','view') or (project_id is not null and public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "advances_insert" on public.advances for insert with check (public.is_admin() or public.has_permission('finance','create') or public.has_permission('workforce','create') or (project_id is not null and public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "advances_update" on public.advances for update using (public.is_admin() or public.has_permission('finance','edit') or public.has_permission('workforce','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('finance','edit') or public.has_permission('workforce','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "advances_delete" on public.advances for delete using (public.is_admin() or public.has_permission('finance','delete') or public.has_permission('workforce','delete') or (project_id is not null and public.has_permission('operations','delete') and public.manages_project(project_id)));

drop policy if exists "management_expenses" on public.expenses;
drop policy if exists "admin_expenses" on public.expenses;
drop policy if exists "manager_expenses" on public.expenses;
create policy "expenses_select" on public.expenses for select using (public.is_admin() or public.has_permission('finance','view') or (project_id is not null and public.has_permission('operations','view') and public.manages_project(project_id)));
create policy "expenses_insert" on public.expenses for insert with check (public.is_admin() or public.has_permission('finance','create') or (project_id is not null and public.has_permission('operations','create') and public.manages_project(project_id)));
create policy "expenses_update" on public.expenses for update using (public.is_admin() or public.has_permission('finance','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id))) with check (public.is_admin() or public.has_permission('finance','edit') or (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)));
create policy "expenses_delete" on public.expenses for delete using (public.is_admin() or public.has_permission('finance','delete') or (project_id is not null and public.has_permission('operations','delete') and public.manages_project(project_id)));

drop policy if exists "management_receipts_read" on storage.objects;
drop policy if exists "management_receipts_write" on storage.objects;
drop policy if exists "management_receipts_delete" on storage.objects;
create policy "permission_receipts_read" on storage.objects for select to authenticated using (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','view') or (public.has_permission('operations','view') and public.manages_project((split_part(name, '/', 1))::uuid))));
create policy "permission_receipts_write" on storage.objects for insert to authenticated with check (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','create') or (public.has_permission('operations','create') and public.manages_project((split_part(name, '/', 1))::uuid))));
create policy "permission_receipts_delete" on storage.objects for delete to authenticated using (bucket_id = 'receipts' and (public.is_admin() or public.has_permission('finance','delete') or (public.has_permission('operations','delete') and public.manages_project((split_part(name, '/', 1))::uuid))));
