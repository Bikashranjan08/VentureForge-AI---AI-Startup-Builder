# Environment Setup — VentureForge AI

## Frontend (`.env`)
Copy `.env.example` to `.env` in the project root:
- `VITE_SUPABASE_URL`: Your Supabase Project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase `anon` / publishable key.

## Never Expose in Frontend
- Supabase `service_role` key
- External LLM API keys (set these as Supabase Edge Function secrets instead)
