-- Step 3 additive field for material request notes.
-- Safe to run against an existing enterprise-upgrade database.
alter table public.material_requests add column if not exists notes text;
