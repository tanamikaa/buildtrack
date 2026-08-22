-- Admin/Manager access model. Run after schema.sql (or migrate-from-starter.sql).
-- Admin: full access. Manager: can update data only for projects assigned by an admin.
alter table public.projects add column if not exists manager_id uuid references public.profiles(id) on delete set null;
create index if not exists projects_manager_idx on public.projects(manager_id);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role() = 'admin'
$$;
create or replace function public.manages_project(target_project_id uuid) returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (select 1 from public.projects where id = target_project_id and manager_id = auth.uid())
$$;

drop policy if exists "management_projects" on public.projects;
drop policy if exists "management_assignments" on public.worker_assignments;
drop policy if exists "management_attendance" on public.attendance;
drop policy if exists "management_advances" on public.advances;
drop policy if exists "management_expenses" on public.expenses;
drop policy if exists "management manages projects" on public.projects;
drop policy if exists "management manages assignments" on public.worker_assignments;
drop policy if exists "management manages attendance" on public.attendance;
drop policy if exists "management manages advances" on public.advances;
drop policy if exists "management manages expenses" on public.expenses;

create policy "admin_projects" on public.projects for all using (public.is_admin()) with check (public.is_admin());
create policy "manager_assigned_projects" on public.projects for select using (public.has_permission('projects','view') and manager_id = auth.uid());
create policy "manager_updates_assigned_projects" on public.projects for update using (public.has_permission('projects','edit') and manager_id = auth.uid()) with check (public.has_permission('projects','edit') and manager_id = auth.uid());

create policy "admin_assignments" on public.worker_assignments for all using (public.is_admin()) with check (public.is_admin());
create policy "manager_assignments" on public.worker_assignments for all using (public.has_permission('operations','edit') and public.manages_project(project_id)) with check (public.has_permission('operations','edit') and public.manages_project(project_id));
create policy "admin_attendance" on public.attendance for all using (public.is_admin()) with check (public.is_admin());
create policy "manager_attendance" on public.attendance for all using (public.has_permission('operations','edit') and public.manages_project(project_id)) with check (public.has_permission('operations','edit') and public.manages_project(project_id));
create policy "admin_advances" on public.advances for all using (public.is_admin()) with check (public.is_admin());
create policy "manager_advances" on public.advances for all using (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)) with check (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id));
create policy "admin_expenses" on public.expenses for all using (public.is_admin()) with check (public.is_admin());
create policy "manager_expenses" on public.expenses for all using (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id)) with check (project_id is not null and public.has_permission('operations','edit') and public.manages_project(project_id));
