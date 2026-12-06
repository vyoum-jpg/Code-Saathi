# Fix missing Code Saathi progress tables

The errors `Could not find the table 'public.user_lesson_progress'` and
`Could not find the table 'public.user_arena_progress'` mean these database
objects have not been created in the Supabase project, or PostgREST has not
refreshed its schema cache.

## Apply the migration (required once)

1. Open the Supabase dashboard for the project used by the deployed Code Saathi site.
2. Open **SQL Editor** and create a **New query**.
3. Open `supabase/migrations/002_create_progress_tables.sql` from this project.
4. Copy the entire file into the SQL Editor and click **Run**.
5. In **Table Editor**, confirm that `user_lesson_progress` and `user_arena_progress` now exist in the `public` schema.
6. Refresh Code Saathi and sign in again.

The migration creates the two progress tables, unique keys used by the app's
upserts, indexes, and Row Level Security policies. Each authenticated user can
read and write only rows whose `user_id` matches their Supabase auth ID. It is
safe to run more than once.

## If the tables exist but the same error remains

The migration sends `NOTIFY pgrst, 'reload schema'` to refresh PostgREST's schema
cache. Wait briefly, then reload the site. If the error persists, verify that
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel point
to the same Supabase project where you ran the SQL.

## Important

Run this SQL against the production Supabase project used by Vercel, not only a
local Supabase instance or a different development project. Do not disable RLS
to work around these errors.
