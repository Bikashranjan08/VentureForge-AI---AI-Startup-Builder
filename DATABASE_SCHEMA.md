# Database Schema — VentureForge AI

All tables live in `public` schema and use UUID primary keys, timestamps, and foreign-key cascades.

- `profiles`: User profile linked to `auth.users(id)` (`founder` or `admin` role).
- `projects`: Startup projects owned by `user_id`.
- `project_inputs`: Target market, budget, location, goals, constraints per project.
- `analyses`: Cached AI analysis outputs (`output_json` JSONB) per project & module.
- `personas`: Customer personas per project.
- `competitors`: Competitor analysis records per project.
- `financial_models`: Deterministic financial assumptions & scenarios (`JSONB`).
- `roadmaps`: Startup roadmap phases, budget breakdown, and risk analysis (`JSONB`).
- `reports`: Saved startup business reports (`content_json` JSONB).
- `pitch_decks`: Saved pitch deck slides (`slides` JSONB).
- `logo_designs`: Brand identity briefs and generated logo references.
- `contact_submissions`: Contact form messages.
- `audit_logs`: User and system action logs.
