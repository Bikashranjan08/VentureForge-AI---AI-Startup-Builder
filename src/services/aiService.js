import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { SupabaseService } from '../db/supabaseService';

export const AI_MODULES = [
  'business_analyst',
  'market_analyst',
  'customer_persona',
  'business_model',
  'mvp_planner',
  'marketing_strategy',
  'financial_assumptions',
  'risk_analysis',
  'startup_roadmap',
  'startup_report',
];

export async function runAIAnalysis({ projectId, module, startupData, forceRefresh = false }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.');
  }

  // Reuse saved analysis unless user explicitly requests regeneration
  if (projectId && !forceRefresh) {
    const existing = await SupabaseService.analyses.getByProject(projectId);
    const cached = existing.find((a) => a.module === module);
    if (cached) {
      return { module, data: cached.output_json, source: 'cache' };
    }
  }

  const { data, error } = await supabase.functions.invoke('ai-analyze', {
    body: { module, startupData },
  });

  if (error) {
    let detailedMsg = error.message || 'AI Edge Function request failed.';
    try {
      if (error.context && typeof error.context.json === 'function') {
        const errBody = await error.context.json();
        if (errBody?.error) {
          detailedMsg = errBody.details ? `${errBody.error} — ${errBody.details}` : errBody.error;
        }
      }
    } catch { /* ignore parse error */ }
    throw new Error(detailedMsg);
  }
  if (data?.error) {
    throw new Error(data.error);
  }

  if (projectId && data?.data) {
    await SupabaseService.analyses.save(projectId, module, data.data);
  }

  return data;
}
