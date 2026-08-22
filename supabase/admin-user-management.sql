-- Step 4: employee metadata used by the admin user-management screen.
-- Run after schema.sql and enterprise-roles.sql (or enterprise-upgrade.sql).
alter table public.profiles add column if not exists department text;
alter table public.profiles add column if not exists emergency_contact text;
alter table public.profiles add column if not exists joining_date date;
alter table public.profiles add column if not exists skill_trade text;

-- Keep profile and role-permission writes restricted to administrators.
alter table public.profiles enable row level security;
alter table public.role_permissions enable row level security;
drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "role_permissions_admin_all" on public.role_permissions;
create policy "role_permissions_admin_all" on public.role_permissions for all using (public.is_admin()) with check (public.is_admin());
