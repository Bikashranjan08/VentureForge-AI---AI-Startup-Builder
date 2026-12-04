# Changelog — VentureForge AI

## [Phase 8] — 2026-12-04
### Changed
- Connected `src/pages/ContactPage.jsx` to `SupabaseService.contact.submit` with input validation and local fallback.

## [Phase 7] — 2026-12-04
### Added
- Created `src/pages/ReportPage.jsx` with 16-section Startup Business Report Generator, print/PDF export, and Supabase/local persistence.
- Wired `report` route into `src/App.jsx`.

## [Phase 6] — 2026-12-04
### Added
- Created `src/pages/PitchDeckPage.jsx` with 13-slide Easy Pitch Deck Builder, slide editor, add/remove slides, print/PDF export, and Supabase/local persistence.
- Wired `pitch-deck` route into `src/App.jsx`.

## [Phase 5] — 2026-12-04
### Added
- Created `supabase/functions/ai-analyze/index.ts` for secure, authenticated server-side AI analysis across all 10 modules + `business_ideas`.
- Created `src/services/aiService.js` with Supabase Edge Function invocation and `analyses` table caching.
- Created `EDGE_FUNCTIONS.md`.

## [Phase 4] — 2026-12-04
### Added
- Created `src/utils/financialEngine.js` with deterministic 12-month financial projections, break-even analysis, and Conservative/Moderate/Optimistic scenarios.
- Created `src/components/FinancialPlanner.jsx` for interactive assumption editing and saving financial models.

## [Phase 3] — 2026-12-04
### Added
- Created `src/db/supabaseService.js` for Supabase PostgreSQL CRUD across profiles, projects, roadmaps, analyses, financials, pitch decks, reports, logos, and contact submissions.
- Created `MIGRATION_GUIDE.md`.

### Changed
- Updated `src/context/AuthContext.jsx` to integrate Supabase Auth (`signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail`, `onAuthStateChange`) and cloud profile updates, while preserving local fallback when `.env` is unconfigured.
- Fixed `login` in `AuthContext.jsx` so unknown emails are rejected instead of silently creating an account.

## [Phase 2] — 2026-12-04
### Added
- Installed `@supabase/supabase-js`.
- Created `.env.example` and `src/lib/supabaseClient.js`.
- Created `supabase/migrations/001_initial_schema.sql` with 13 tables, indexes, signup trigger, and RLS policies.
- Created `SUPABASE_SETUP.md`, `DATABASE_SCHEMA.md`, `RLS_POLICIES.md`, and `ENVIRONMENT_SETUP.md`.

## [Phase 1] — 2026-12-04
### Verified
- Installed `node_modules` via `npm install`.
- Verified `npm run build` succeeds (0 errors) and `npm run lint` passes (0 errors, 41 warnings).

## [Phase 0] — 2026-12-04
### Added
- Created `PROJECT_PROGRESS.md`, `FEATURE_STATUS.md`, and `CHANGELOG.md` after initial repository inspection.
