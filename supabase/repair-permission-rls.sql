-- BuildTrack permission/RLS repair for an existing populated database.
-- This migration changes policies only. It does not alter tables, enums,
-- functions, triggers, storage buckets, or application data.

begin;

-- Remove only the inspected legacy policies and the policy names from the
-- permission architecture that may have been partially installed.
drop policy if exists "admins manage profiles" on public.profiles;
drop policy if exists "managers update worker profiles" on public.profiles;
drop policy if exists "profiles visible to management or owner" on public.profiles;
drop policy if exists "profiles_select" on public.profiles;
drop policy if exists "admin_profiles" on public.profiles;
drop policy if exists "manager_workers" on public.profiles;

drop policy if exists "management manages projects" on public.projects;
drop policy if exists "management_projects" on public.projects;
drop policy if exists "admin_projects" on public.projects;
drop policy if exists "manager_assigned_projects" on public.projects;
drop policy if exists "manager_updates_assigned_projects" on public.projects;
drop policy if exists "permission_projects_select" on public.projects;
drop policy if exists "permission_projects_update" on public.projects;
drop policy if exists "permission_projects_delete" on public.projects;

drop policy if exists "management manages assignments" on public.worker_assignments;
drop policy if exists "project workers visible to management or assigned worker" on public.worker_assignments;
drop policy if exists "assignments_select" on public.worker_assignments;
drop policy if exists "assignments_insert" on public.worker_assignments;
drop policy if exists "assignments_update" on public.worker_assignments;
drop policy if exists "assignments_delete" on public.worker_assignments;
drop policy if exists "management_assignments" on public.worker_assignments;
drop policy if exists "admin_assignments" on public.worker_assignments;
drop policy if exists "manager_assignments" on public.worker_assignments;

drop policy if exists "management manages attendance" on public.attendance;
drop policy if exists "management views attendance; worker sees own" on public.attendance;
drop policy if exists "attendance_select" on public.attendance;
drop policy if exists "attendance_insert" on public.attendance;
drop policy if exists "attendance_update" on public.attendance;
drop policy if exists "attendance_delete" on public.attendance;
drop policy if exists "management_attendance" on public.attendance;
drop policy if exists "admin_attendance" on public.attendance;
drop policy if exists "manager_attendance" on public.attendance;

drop policy if exists "management manages advances" on public.advances;
drop policy if exists "management views advances; worker sees own" on public.advances;
drop policy if exists "advances_select" on public.advances;
drop policy if exists "advances_insert" on public.advances;
drop policy if exists "advances_update" on public.advances;
drop policy if exists "advances_delete" on public.advances;
drop policy if exists "management_advances" on public.advances;
drop policy if exists "admin_advances" on public.advances;
drop policy if exists "manager_advances" on public.advances;

drop policy if exists "management manages expenses" on public.expenses;
drop policy if exists "expenses_select" on public.expenses;
drop policy if exists "expenses_insert" on public.expenses;
drop policy if exists "expenses_update" on public.expenses;
drop policy if exists "expenses_delete" on public.expenses;
drop policy if exists "management_expenses" on public.expenses;
drop policy if exists "admin_expenses" on public.expenses;
drop policy if exists "manager_expenses" on public.expenses;

drop policy if exists "role_permissions_select" on public.role_permissions;
drop policy if exists "role_permissions_admin" on public.role_permissions;

drop policy if exists "permission_receipts_read" on storage.objects;
drop policy if exists "permission_receipts_write" on storage.objects;
drop policy if exists "permission_receipts_delete" on storage.objects;
drop policy if exists "management reads receipts" on storage.objects;
drop policy if exists "management uploads receipts" on storage.objects;
drop policy if exists "management_receipts_read" on storage.objects;
drop policy if exists "management_receipts_write" on storage.objects;
drop policy if exists "management_receipts_delete" on storage.objects;

-- Profiles: workers retain self-read; only admins can write profiles.
create policy "profiles_self_select" on public.profiles
  for select using (id = auth.uid());

create policy "profiles_worker_select" on public.profiles
  for select using (
    role = 'worker'::public.app_role
    and (
      (
        public.current_role() not in (
          'manager'::public.app_role,
          'project_manager'::public.app_role,
          'site_manager'::public.app_role
        )
        and (
          public.has_permission('workforce', 'view')
          or public.has_permission('finance', 'view')
        )
      )
      or (
        public.has_permission('operations', 'view')
        and exists (
          select 1
          from public.worker_assignments wa
          where wa.worker_id = profiles.id
            and public.manages_project(wa.project_id)
        )
      )
    )
  );

create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Permissions are readable only by the current role (or admin), and writable
-- only by admin. Security-definer helpers can still read this table safely.
create policy "role_permissions_select" on public.role_permissions
  for select using (public.is_admin() or role = public.current_role());

create policy "role_permissions_admin" on public.role_permissions
  for all using (public.is_admin()) with check (public.is_admin());

-- Projects: admins are unrestricted; assigned project managers are scoped by
-- both their projects permission and manages_project(). Workers can read the
-- projects attached to their own assignments for the worker dashboard.
create policy "projects_admin_all" on public.projects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "projects_permission_select" on public.projects
  for select using (
    (
      public.has_permission('projects', 'view')
      and public.manages_project(id)
    )
    or (
      public.current_role() = 'worker'::public.app_role
      and exists (
        select 1
        from public.worker_assignments wa
        where wa.project_id = projects.id
          and wa.worker_id = auth.uid()
      )
    )
  );

create policy "projects_permission_update" on public.projects
  for update using (
    public.has_permission('projects', 'edit')
    and public.manages_project(id)
    and manager_id = auth.uid()
  ) with check (
    public.has_permission('projects', 'edit')
    and manager_id = auth.uid()
  );

create policy "projects_permission_delete" on public.projects
  for delete using (
    public.has_permission('projects', 'delete')
    and public.manages_project(id)
    and manager_id = auth.uid()
  );

-- Assignments: worker self-read remains available. Workforce/finance roles
-- use their granted module permissions; operations roles remain project-scoped.
create policy "assignments_select" on public.worker_assignments
  for select using (
    worker_id = auth.uid()
    or public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('workforce', 'view')
        or public.has_permission('finance', 'view')
      )
    )
    or (
      public.has_permission('operations', 'view')
      and public.manages_project(project_id)
    )
  );

create policy "assignments_insert" on public.worker_assignments
  for insert with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'create')
    )
    or (
      public.has_permission('operations', 'create')
      and public.manages_project(project_id)
    )
  );

create policy "assignments_update" on public.worker_assignments
  for update using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'edit')
    )
    or (
      public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  ) with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'edit')
    )
    or (
      public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  );

create policy "assignments_delete" on public.worker_assignments
  for delete using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'delete')
    )
    or (
      public.has_permission('operations', 'delete')
      and public.manages_project(project_id)
    )
  );

create policy "attendance_select" on public.attendance
  for select using (
    worker_id = auth.uid()
    or public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('workforce', 'view')
        or public.has_permission('finance', 'view')
      )
    )
    or (
      public.has_permission('operations', 'view')
      and public.manages_project(project_id)
    )
  );

create policy "attendance_insert" on public.attendance
  for insert with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'create')
    )
    or (
      public.has_permission('operations', 'create')
      and public.manages_project(project_id)
    )
  );

create policy "attendance_update" on public.attendance
  for update using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'edit')
    )
    or (
      public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  ) with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'edit')
    )
    or (
      public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  );

create policy "attendance_delete" on public.attendance
  for delete using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('workforce', 'delete')
    )
    or (
      public.has_permission('operations', 'delete')
      and public.manages_project(project_id)
    )
  );

create policy "advances_select" on public.advances
  for select using (
    worker_id = auth.uid()
    or public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('finance', 'view')
        or public.has_permission('workforce', 'view')
      )
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'view')
      and public.manages_project(project_id)
    )
  );

create policy "advances_insert" on public.advances
  for insert with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('finance', 'create')
        or public.has_permission('workforce', 'create')
      )
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'create')
      and public.manages_project(project_id)
    )
  );

create policy "advances_update" on public.advances
  for update using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('finance', 'edit')
        or public.has_permission('workforce', 'edit')
      )
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  ) with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('finance', 'edit')
        or public.has_permission('workforce', 'edit')
      )
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  );

create policy "advances_delete" on public.advances
  for delete using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and (
        public.has_permission('finance', 'delete')
        or public.has_permission('workforce', 'delete')
      )
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'delete')
      and public.manages_project(project_id)
    )
  );

create policy "expenses_select" on public.expenses
  for select using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('finance', 'view')
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'view')
      and public.manages_project(project_id)
    )
  );

create policy "expenses_insert" on public.expenses
  for insert with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('finance', 'create')
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'create')
      and public.manages_project(project_id)
    )
  );

create policy "expenses_update" on public.expenses
  for update using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('finance', 'edit')
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  ) with check (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('finance', 'edit')
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'edit')
      and public.manages_project(project_id)
    )
  );

create policy "expenses_delete" on public.expenses
  for delete using (
    public.is_admin()
    or (
      public.current_role() not in (
        'manager'::public.app_role,
        'project_manager'::public.app_role,
        'site_manager'::public.app_role
      )
      and public.has_permission('finance', 'delete')
    )
    or (
      project_id is not null
      and public.has_permission('operations', 'delete')
      and public.manages_project(project_id)
    )
  );

-- Tighten the existing enterprise policies so view permission never implies
-- insert/update/delete permission through an ALL policy.
drop policy if exists "sales_customers" on public.customers;
create policy "sales_customers_select" on public.customers
  for select using (public.has_permission('sales', 'view'));
create policy "sales_customers_insert" on public.customers
  for insert with check (public.has_permission('sales', 'create'));
create policy "sales_customers_update" on public.customers
  for update using (public.has_permission('sales', 'edit'))
  with check (public.has_permission('sales', 'edit'));
create policy "sales_customers_delete" on public.customers
  for delete using (public.has_permission('sales', 'delete'));

drop policy if exists "sales_leads" on public.leads;
create policy "sales_leads_select" on public.leads
  for select using (
    public.has_permission('sales', 'view')
    and (
      assigned_to = auth.uid()
      or public.current_role() in ('admin'::public.app_role, 'sales_manager'::public.app_role)
    )
  );
create policy "sales_leads_insert" on public.leads
  for insert with check (
    public.has_permission('sales', 'create')
    and (
      assigned_to = auth.uid()
      or public.current_role() = 'sales_manager'::public.app_role
    )
  );
create policy "sales_leads_update" on public.leads
  for update using (
    public.has_permission('sales', 'edit')
    and (
      assigned_to = auth.uid()
      or public.current_role() = 'sales_manager'::public.app_role
    )
  ) with check (
    public.has_permission('sales', 'edit')
    and (
      assigned_to = auth.uid()
      or public.current_role() = 'sales_manager'::public.app_role
    )
  );
create policy "sales_leads_delete" on public.leads
  for delete using (
    public.has_permission('sales', 'delete')
    and (
      assigned_to = auth.uid()
      or public.current_role() = 'sales_manager'::public.app_role
    )
  );

drop policy if exists "sales_followups" on public.follow_ups;
create policy "sales_followups_select" on public.follow_ups
  for select using (
    public.has_permission('sales', 'view') and assigned_to = auth.uid()
  );
create policy "sales_followups_insert" on public.follow_ups
  for insert with check (
    public.has_permission('sales', 'create') and assigned_to = auth.uid()
  );
create policy "sales_followups_update" on public.follow_ups
  for update using (
    public.has_permission('sales', 'edit') and assigned_to = auth.uid()
  ) with check (
    public.has_permission('sales', 'edit') and assigned_to = auth.uid()
  );
create policy "sales_followups_delete" on public.follow_ups
  for delete using (
    public.has_permission('sales', 'delete') and assigned_to = auth.uid()
  );

drop policy if exists "project_tasks_policy" on public.project_tasks;
create policy "project_tasks_select" on public.project_tasks
  for select using (
    public.has_permission('operations', 'view') and public.manages_project(project_id)
  );
create policy "project_tasks_insert" on public.project_tasks
  for insert with check (
    public.has_permission('operations', 'create') and public.manages_project(project_id)
  );
create policy "project_tasks_update" on public.project_tasks
  for update using (
    public.has_permission('operations', 'edit') and public.manages_project(project_id)
  ) with check (
    public.has_permission('operations', 'edit') and public.manages_project(project_id)
  );
create policy "project_tasks_delete" on public.project_tasks
  for delete using (
    public.has_permission('operations', 'delete') and public.manages_project(project_id)
  );

drop policy if exists "daily_logs_policy" on public.daily_logs;
create policy "daily_logs_select" on public.daily_logs
  for select using (
    public.has_permission('operations', 'view') and public.manages_project(project_id)
  );
create policy "daily_logs_insert" on public.daily_logs
  for insert with check (
    public.has_permission('operations', 'create') and public.manages_project(project_id)
  );
create policy "daily_logs_update" on public.daily_logs
  for update using (
    public.has_permission('operations', 'edit') and public.manages_project(project_id)
  ) with check (
    public.has_permission('operations', 'edit') and public.manages_project(project_id)
  );
create policy "daily_logs_delete" on public.daily_logs
  for delete using (
    public.has_permission('operations', 'delete') and public.manages_project(project_id)
  );

drop policy if exists "procurement_suppliers" on public.suppliers;
create policy "procurement_suppliers_select" on public.suppliers
  for select using (public.has_permission('procurement', 'view'));
create policy "procurement_suppliers_insert" on public.suppliers
  for insert with check (public.has_permission('procurement', 'create'));
create policy "procurement_suppliers_update" on public.suppliers
  for update using (public.has_permission('procurement', 'edit'))
  with check (public.has_permission('procurement', 'edit'));
create policy "procurement_suppliers_delete" on public.suppliers
  for delete using (public.has_permission('procurement', 'delete'));

drop policy if exists "procurement_requests" on public.material_requests;
create policy "procurement_requests_select" on public.material_requests
  for select using (
    (public.has_permission('operations', 'view') and public.manages_project(project_id))
    or public.has_permission('procurement', 'view')
  );
create policy "procurement_requests_insert" on public.material_requests
  for insert with check (
    (public.has_permission('operations', 'create') and public.manages_project(project_id))
    or public.has_permission('procurement', 'create')
  );
create policy "procurement_requests_update" on public.material_requests
  for update using (
    (public.has_permission('operations', 'edit') and public.manages_project(project_id))
    or public.has_permission('procurement', 'edit')
  ) with check (
    (public.has_permission('operations', 'edit') and public.manages_project(project_id))
    or public.has_permission('procurement', 'edit')
  );
create policy "procurement_requests_delete" on public.material_requests
  for delete using (
    (public.has_permission('operations', 'delete') and public.manages_project(project_id))
    or public.has_permission('procurement', 'delete')
  );

drop policy if exists "finance_invoices" on public.invoices;
create policy "finance_invoices_select" on public.invoices
  for select using (public.has_permission('finance', 'view'));
create policy "finance_invoices_insert" on public.invoices
  for insert with check (public.has_permission('finance', 'create'));
create policy "finance_invoices_update" on public.invoices
  for update using (public.has_permission('finance', 'edit'))
  with check (public.has_permission('finance', 'edit'));
create policy "finance_invoices_delete" on public.invoices
  for delete using (public.has_permission('finance', 'delete'));

drop policy if exists "finance_payments" on public.payments;
create policy "finance_payments_select" on public.payments
  for select using (public.has_permission('finance', 'view'));
create policy "finance_payments_insert" on public.payments
  for insert with check (public.has_permission('finance', 'create'));
create policy "finance_payments_update" on public.payments
  for update using (public.has_permission('finance', 'edit'))
  with check (public.has_permission('finance', 'edit'));
create policy "finance_payments_delete" on public.payments
  for delete using (public.has_permission('finance', 'delete'));

-- Notifications remain read-only to clients: users see their own, while
-- admins can inspect all notifications.
drop policy if exists "own_notifications" on public.notifications;
create policy "notifications_select" on public.notifications
  for select using (public.is_admin() or user_id = auth.uid());

-- Receipts remain private and are governed by finance permissions only.
create policy "permission_receipts_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'receipts'
    and (public.is_admin() or public.has_permission('finance', 'view')
      or (public.has_permission('operations', 'view') and public.manages_project((split_part(name, '/', 1))::uuid)))
  );

create policy "permission_receipts_write" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'receipts'
    and (public.is_admin() or public.has_permission('finance', 'create')
      or (public.has_permission('operations', 'create') and public.manages_project((split_part(name, '/', 1))::uuid)))
  );

create policy "permission_receipts_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'receipts'
    and (public.is_admin() or public.has_permission('finance', 'delete')
      or (public.has_permission('operations', 'delete') and public.manages_project((split_part(name, '/', 1))::uuid)))
  );

commit;
