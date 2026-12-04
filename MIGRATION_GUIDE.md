# Local Data Migration Guide — VentureForge AI

If you previously used VentureForge AI in local-only mode (`localStorage` keys `vf_db_*` and `venture_ai_*`), your local data is **not** deleted automatically.

## Safe Migration Steps
1. Configure `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Register or log in with your Supabase account.
3. Your existing local projects and roadmaps remain in `localStorage` under `vf_db_*` until you re-save or export them into your Supabase-backed account.
