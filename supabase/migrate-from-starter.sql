-- Upgrade the ORIGINAL BuildTrack starter schema to the expanded application schema.
-- Run this once in the Supabase SQL Editor. It preserves existing records.
create type public.project_status as enum ('planning', 'active', 'completed', 'paused');
create type public.assignment_status as enum ('active', 'completed');
create type public.attendance_status as enum ('present', 'absent', 'half_day', 'leave');
alter type public.expense_category add value if not exists 'food';
alter type public.expense_category add value if not exists 'electricity';
alter type public.expense_category add value if not exists 'water';
alter type public.expense_category add value if not exists 'miscellaneous';

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
update public.profiles p set email = u.email from auth.users u where p.id = u.id and p.email is null;

alter table public.projects add column if not exists description text;
alter table public.projects add column if not exists client_name text;
alter table public.projects add column if not exists location text;
alter table public.projects add column if not exists start_date date;
alter table public.projects add column if not exists expected_end_date date;
alter table public.projects add column if not exists status public.project_status not null default 'planning';
alter table public.projects add column if not exists budget numeric(12,2) not null default 0;
alter table public.projects add column if not exists updated_at timestamptz not null default now();
update public.projects set status = case when is_active then 'active'::public.project_status else 'completed'::public.project_status end where status = 'planning';

alter table public.project_workers rename to worker_assignments;
alter table public.worker_assignments rename column assigned_at to assigned_date;
alter table public.worker_assignments add column if not exists id uuid default gen_random_uuid();
alter table public.worker_assignments add column if not exists end_date date;
alter table public.worker_assignments add column if not exists daily_wage numeric(12,2) not null default 0;
alter table public.worker_assignments add column if not exists status public.assignment_status not null default 'active';
alter table public.worker_assignments add column if not exists created_at timestamptz not null default now();

alter table public.attendance rename column work_date to attendance_date;
alter table public.attendance add column if not exists project_id uuid references public.projects(id) on delete cascade;
alter table public.attendance add column if not exists status public.attendance_status;
alter table public.attendance add column if not exists overtime_hours numeric(5,2) not null default 0;
alter table public.attendance add column if not exists notes text;
alter table public.attendance add column if not exists created_at timestamptz not null default now();
update public.attendance set status = case when present then 'present'::public.attendance_status else 'absent'::public.attendance_status end where status is null;

alter table public.advances add column if not exists project_id uuid references public.projects(id) on delete set null;
alter table public.advances add column if not exists reason text;
alter table public.expenses rename column notes to description;
alter table public.expenses add column if not exists updated_at timestamptz not null default now();

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', 'New worker'), new.email, new.raw_user_meta_data ->> 'phone');
  return new;
end;
$$;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists profiles_updated on public.profiles;
drop trigger if exists projects_updated on public.projects;
drop trigger if exists expenses_updated on public.expenses;
create trigger profiles_updated before update on public.profiles for each row execute procedure public.set_updated_at();
create trigger projects_updated before update on public.projects for each row execute procedure public.set_updated_at();
create trigger expenses_updated before update on public.expenses for each row execute procedure public.set_updated_at();

drop view if exists public.worker_salary_summary;
create view public.worker_salary_summary with (security_invoker = true) as
select p.id worker_id, p.full_name, a.project_id,
  count(at.id) filter (where at.status in ('present','half_day'))::int days_worked,
  coalesce(sum(case when at.status = 'present' then a.daily_wage when at.status = 'half_day' then a.daily_wage / 2 else 0 end), 0) + coalesce(sum(at.overtime_hours * a.daily_wage / 8), 0) gross_salary,
  coalesce((select sum(ad.amount) from public.advances ad where ad.worker_id = p.id), 0) advances_taken
from public.profiles p left join public.worker_assignments a on a.worker_id = p.id and a.status = 'active'
left join public.attendance at on at.worker_id = p.id and at.project_id = a.project_id group by p.id, p.full_name, a.project_id, a.daily_wage;
