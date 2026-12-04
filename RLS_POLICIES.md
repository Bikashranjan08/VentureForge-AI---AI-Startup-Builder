# Row Level Security (RLS) Policies — VentureForge AI

RLS is enabled on all 13 tables in `supabase/migrations/001_initial_schema.sql`:

- `profiles`: Users can `SELECT` and `UPDATE` only their own profile (`auth.uid() = id`). Users cannot escalate their own `role` to `'admin'`. Admins can `SELECT` all profiles via `public.is_admin()`.
- `projects`: Users can `ALL` (select/insert/update/delete) only where `auth.uid() = user_id`.
- Child tables (`project_inputs`, `analyses`, `personas`, `competitors`, `financial_models`, `roadmaps`, `reports`, `pitch_decks`): Access is granted only if the parent `projects` row belongs to `auth.uid()`.
- `logo_designs`: Users can `ALL` only where `auth.uid() = user_id`.
- `contact_submissions`: Anyone can `INSERT`; only admins (`public.is_admin()`) can `SELECT`.
- `audit_logs`: Authenticated users can `INSERT` their own logs; only admins can `SELECT`.
