-- Run this file FIRST, by itself, in Supabase SQL Editor.
-- After it reports success, run enterprise-upgrade.sql in a new query.
alter type public.app_role add value if not exists 'sales_manager';
alter type public.app_role add value if not exists 'sales_executive';
alter type public.app_role add value if not exists 'project_manager';
alter type public.app_role add value if not exists 'site_manager';
alter type public.app_role add value if not exists 'finance_manager';
alter type public.app_role add value if not exists 'purchase_manager';
alter type public.app_role add value if not exists 'hr_manager';
