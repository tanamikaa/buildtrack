# BuildTrack

Construction management dashboard built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Install and run

```bash
npm install
copy .env.local.example .env.local
npm run dev
```

Set these values in `.env.local` using **Project URL** and the anon/publishable key from Supabase Settings → API:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Do not append `/rest/v1` to the project URL. Never add a service-role key to this application.

## Supabase setup

1. Create a new Supabase project.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor. It creates the tables, profile trigger, salary view, indexes, RLS policies, and Storage policies.
3. In **Storage**, create a private bucket named `receipts`.
4. Register the first account at `/signup`.
5. Promote it to an administrator in SQL:

```sql
update public.profiles set role = 'admin' where id = '<user-uuid>';
```

For an existing starter database, run `supabase/migrate-from-starter.sql`, then run `supabase/enterprise-roles.sql` in a separate successful SQL query, and finally run `supabase/role-permission-architecture.sql`. The final migration seeds the existing `role_permissions` table and replaces broad core policies with permission-aware, project-scoped policies. Admin access is built into the permission helper; management roles must be granted explicit module permissions.

The schema is written for a fresh project. If the older starter schema has already been run, create a new Supabase project or apply an explicit migration before replacing it; re-running the full schema against existing tables will fail.

## Routes

- `/` public landing page (signed-in users are redirected to their dashboard)
- `/management/sales`, `/management/finance`, `/management/procurement`, `/management/workforce` department modules (leads, follow-ups, customers, invoices, payments, suppliers, material approvals, workforce). They need the tables from `supabase/enterprise-upgrade.sql` plus `supabase/repair-permission-rls.sql`; if those are missing the page shows a setup notice instead of crashing.
- `/login`, `/signup`, `/unauthorized`
- `/admin`, `/admin/projects`, `/admin/workers`, `/admin/attendance`, `/admin/expenses`, `/admin/advances`, `/admin/salaries`, `/admin/reports`, `/admin/users`
- `/manager` and the equivalent management routes except users
- `/worker`

Server-side role guards protect dashboard and management routes, while RLS enforces the same boundaries in Supabase. Workers can only query their own assignments, attendance, advances, and salary data.

## Verification

```bash
npm run build
```

The production build succeeds. To test with real data, complete the Supabase setup above, sign up, promote the first account, then sign in and add projects, expenses, advances, and attendance records.

## Troubleshooting

- **“Invalid path specified in request URL”**: use `https://your-project.supabase.co`, not the `/rest/v1` endpoint.
- **404 after sign-in**: restart the dev server after adding routes, and check your role in `profiles`.
- **RLS permission denied**: sign in with an admin/manager account and confirm `schema.sql` has been run.
