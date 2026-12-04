# Supabase Setup Guide — VentureForge AI

1. Create a free project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy:
   - **Project URL** -> `VITE_SUPABASE_URL`
   - **anon / public key** -> `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Create a `.env` file in the project root (copy `.env.example`) and paste those two values.
4. In **SQL Editor**, run `supabase/migrations/001_initial_schema.sql` to create all tables, triggers, indexes, and RLS policies.
5. In **Authentication → Providers**, ensure **Email** is enabled.
6. In **Storage**, create private buckets as needed (`avatars`, `logos`, `reports`).
