# Supabase Edge Functions — VentureForge AI

## Functions
- `supabase/functions/ai-analyze/index.ts`: Authenticated, server-side AI analysis endpoint supporting all 10 startup analysis modules plus `business_ideas`.

## Required Secrets
Set these in **Supabase Dashboard → Edge Functions → Secrets** (or via Supabase CLI):
- `LLM_API_KEY`: Your external LLM API key (e.g., OpenAI / OpenRouter / Groq / Gemini OpenAI-compatible key).
- `LLM_API_URL` *(optional)*: Defaults to `https://api.openai.com/v1/chat/completions`.
- `LLM_MODEL` *(optional)*: Defaults to `gpt-4o-mini`.

## Deploy Command
```bash
supabase functions deploy ai-analyze
```
